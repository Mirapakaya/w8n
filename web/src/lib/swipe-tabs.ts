// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { goto, preloadData } from "$app/navigation";
import { hapticSwitch } from "$lib/haptics";
import { defaultNavPage } from "$lib/subnav";

const TOOLS_TABS = [
    "/tools/links",
    "/tools/qr",
    "/tools/keys",
    "/tools/meet",
    "/tools/board",
    "/tools/voice",
    "/tools/screen",
];

const ABOUT_TABS = [
    "/about/general",
    "/about/privacy",
    "/about/terms",
    "/about/credits",
    "/about/contact",
];

const SETTINGS_TABS = [
    "/settings/appearance",
    "/settings/accessibility",
];

function getPrimaryTabs(): string[] {
    return [
        "/",
        "/notes",
        "/chat",
        "/mail",
        "/convert",
        defaultNavPage("tools"),
    ];
}

export function resolveNeighborTabs(pathname: string): {
    prev: string | null;
    next: string | null;
} {
    const clean = pathname.replace(/\/+$/, "") || "/";

    if (clean.startsWith("/tools/")) {
        const idx = TOOLS_TABS.indexOf(clean);
        if (idx !== -1) {
            return {
                prev: idx > 0 ? TOOLS_TABS[idx - 1] : null,
                next: idx < TOOLS_TABS.length - 1 ? TOOLS_TABS[idx + 1] : null,
            };
        }
    }

    if (clean.startsWith("/about/")) {
        const idx = ABOUT_TABS.indexOf(clean);
        if (idx !== -1) {
            return {
                prev: idx > 0 ? ABOUT_TABS[idx - 1] : null,
                next: idx < ABOUT_TABS.length - 1 ? ABOUT_TABS[idx + 1] : null,
            };
        }
    }

    if (clean.startsWith("/settings/")) {
        const idx = SETTINGS_TABS.indexOf(clean);
        if (idx !== -1) {
            return {
                prev: idx > 0 ? SETTINGS_TABS[idx - 1] : null,
                next: idx < SETTINGS_TABS.length - 1 ? SETTINGS_TABS[idx + 1] : null,
            };
        }
    }

    if (clean === "/about") {
        return { prev: null, next: ABOUT_TABS[0] };
    }

    if (clean === "/settings") {
        return { prev: null, next: SETTINGS_TABS[0] };
    }

    const primary = getPrimaryTabs();
    const normalizedPrimary = primary.map((p) => (p.startsWith("/tools") ? "/tools" : p));
    const lookupPath = clean.startsWith("/tools") ? "/tools" : clean;
    const idx = normalizedPrimary.indexOf(lookupPath);

    if (idx !== -1) {
        return {
            prev: idx > 0 ? primary[idx - 1] : null,
            next: idx < primary.length - 1 ? primary[idx + 1] : null,
        };
    }

    return { prev: null, next: null };
}

function isSwipeIgnoredTarget(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return true;

    if (
        target.closest(
            'input, textarea, select, canvas, video, dialog, [role="dialog"], [data-no-swipe], #dialog-holder'
        )
    ) {
        return true;
    }

    let el: Element | null = target;
    while (el && el !== document.body && el !== document.documentElement) {
        if (el instanceof HTMLElement && el.id !== "content") {
            const style = window.getComputedStyle(el);
            const overflowX = style.overflowX;
            if (
                (overflowX === "auto" || overflowX === "scroll") &&
                el.scrollWidth > el.clientWidth + 2
            ) {
                return true;
            }
        }
        el = el.parentElement;
    }

    return false;
}

function isReducedMotion(): boolean {
    const appEl = document.getElementById("w8n-app");
    if (appEl?.getAttribute("data-reduce-motion") === "true") {
        return true;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function swipeTabs(node: HTMLElement) {
    let startX = 0;
    let startY = 0;
    let tracking = false;
    let swipingHorizontal = false;
    let neighbors: { prev: string | null; next: string | null } = {
        prev: null,
        next: null,
    };

    const resetTransform = () => {
        node.style.transition = "";
        node.style.transform = "";
        node.style.opacity = "";
    };

    const onTouchStart = (e: TouchEvent) => {
        if (!window.matchMedia("(pointer: coarse)").matches) return;
        if (e.touches.length !== 1) {
            tracking = false;
            return;
        }

        const touch = e.touches[0];
        if (
            touch.clientX < 24 ||
            touch.clientX > window.innerWidth - 24 ||
            isSwipeIgnoredTarget(e.target)
        ) {
            tracking = false;
            return;
        }

        neighbors = resolveNeighborTabs(window.location.pathname);
        if (!neighbors.prev && !neighbors.next) {
            tracking = false;
            return;
        }

        startX = touch.clientX;
        startY = touch.clientY;
        tracking = true;
        swipingHorizontal = false;

        if (neighbors.prev) {
            preloadData(neighbors.prev).catch(() => {});
        }
        if (neighbors.next) {
            preloadData(neighbors.next).catch(() => {});
        }
    };

    const onTouchMove = (e: TouchEvent) => {
        if (!tracking || e.touches.length !== 1) return;

        const touch = e.touches[0];
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);

        if (!swipingHorizontal) {
            if (absX < 10) return;
            if (absX < absY * 1.5) {
                tracking = false;
                resetTransform();
                return;
            }
            swipingHorizontal = true;
        }

        const target = dx < 0 ? neighbors.next : neighbors.prev;
        if (!target) {
            if (!isReducedMotion()) {
                node.style.transform = "translateX(0px)";
            }
            return;
        }

        if (!isReducedMotion()) {
            const clamped = Math.max(-24, Math.min(24, dx * 0.25));
            node.style.transition = "none";
            node.style.transform = `translateX(${clamped}px)`;
        }
    };

    const onTouchEnd = async (e: TouchEvent) => {
        if (!tracking) return;
        tracking = false;

        const touch = e.changedTouches[0];
        if (!touch) {
            resetTransform();
            return;
        }

        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);

        if (absX < 60 || absX < absY * 1.5) {
            if (!isReducedMotion()) {
                node.style.transition =
                    "transform 180ms ease-out, opacity 180ms ease-out";
                node.style.transform = "translateX(0px)";
                node.style.opacity = "1";
                setTimeout(resetTransform, 180);
            } else {
                resetTransform();
            }
            return;
        }

        const target = dx < 0 ? neighbors.next : neighbors.prev;
        if (!target) {
            resetTransform();
            return;
        }

        hapticSwitch();

        if (isReducedMotion()) {
            resetTransform();
            await goto(target);
            return;
        }

        const exitShift = dx < 0 ? -24 : 24;
        node.style.transition =
            "transform 180ms ease-out, opacity 180ms ease-out";
        node.style.transform = `translateX(${exitShift}px)`;
        node.style.opacity = "0.72";

        await goto(target);

        requestAnimationFrame(() => {
            node.style.transition =
                "transform 180ms ease-out, opacity 180ms ease-out";
            node.style.transform = "translateX(0px)";
            node.style.opacity = "1";
            setTimeout(resetTransform, 180);
        });
    };

    const onTouchCancel = () => {
        tracking = false;
        resetTransform();
    };

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        const active = document.activeElement;
        if (
            !(active instanceof HTMLElement) ||
            !active.matches('[role="tab"], .sidebar-tab, .subnav-tab')
        ) {
            return;
        }

        const tablist = active.closest(
            '[role="tablist"], .subnav-navigation, #sidebar-tabs'
        );
        if (!tablist) return;

        const tabs = Array.from(
            tablist.querySelectorAll<HTMLElement>(
                '[role="tab"], .sidebar-tab, .subnav-tab'
            )
        );
        const idx = tabs.indexOf(active);
        if (idx === -1) return;

        const nextIdx = e.key === "ArrowRight" ? idx + 1 : idx - 1;
        if (nextIdx < 0 || nextIdx >= tabs.length) return;

        e.preventDefault();
        const targetTab = tabs[nextIdx];
        targetTab.focus();
        hapticSwitch();
        const href = targetTab.getAttribute("href");
        if (href) {
            goto(href);
        }
    };

    node.addEventListener("touchstart", onTouchStart, { passive: true });
    node.addEventListener("touchmove", onTouchMove, { passive: true });
    node.addEventListener("touchend", onTouchEnd, { passive: true });
    node.addEventListener("touchcancel", onTouchCancel, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return {
        destroy() {
            node.removeEventListener("touchstart", onTouchStart);
            node.removeEventListener("touchmove", onTouchMove);
            node.removeEventListener("touchend", onTouchEnd);
            node.removeEventListener("touchcancel", onTouchCancel);
            window.removeEventListener("keydown", onKeyDown);
            resetTransform();
        },
    };
}
