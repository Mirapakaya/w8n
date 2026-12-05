import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const require = createRequire(import.meta.url);

function loadPlaywright() {
    const candidates = [
        "playwright",
        "/usr/local/share/bun-global/node_modules/playwright",
    ];
    for (const candidate of candidates) {
        try {
            return require(candidate);
        } catch {
            // try next candidate
        }
    }
    throw new Error("Playwright module not found");
}

const { chromium } = loadPlaywright();

const BASE_URL = process.env.LAYOUT_TEST_URL || "http://localhost:3000";

const ROUTES = [
    "/",
    "/notes",
    "/chat",
    "/mail",
    "/convert",
    "/tools/links",
    "/tools/qr",
    "/tools/keys",
    "/tools/meet",
    "/tools/board",
    "/tools/voice",
    "/tools/screen",
    "/settings/appearance",
    "/settings/accessibility",
    "/about/general",
    "/about/privacy",
    "/about/terms",
    "/about/credits",
    "/about/contact",
];

const COARSE_VIEWPORTS = [
    [320, 568],
    [360, 640],
    [375, 667],
    [390, 844],
    [430, 932],
    [600, 960],
    [768, 1024],
    [834, 1194],
    [844, 390],
    [915, 412],
];

const FINE_VIEWPORTS = [
    [1024, 768],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
];

const THEMES = ["light", "dark"];

async function isServerUp(url) {
    try {
        const res = await fetch(`${url}/api/v1/health`);
        return res.ok;
    } catch {
        return false;
    }
}

async function ensureServer(url) {
    if (await isServerUp(url)) {
        return null;
    }
    const proc = spawn("pnpm", ["run", "dev"], {
        stdio: "ignore",
        env: { ...process.env, PORT: "3000" },
    });
    const deadline = Date.now() + 25_000;
    while (Date.now() < deadline) {
        if (await isServerUp(url)) {
            return proc;
        }
        await new Promise((r) => setTimeout(r, 400));
    }
    proc.kill("SIGTERM");
    throw new Error("Timed out waiting for w8n server on port 3000");
}

async function inspectPageAtViewport(page, route, width, height, theme) {
    await page.evaluate((t) => {
        const wrapper = document.querySelector("[data-theme]");
        if (wrapper) {
            wrapper.setAttribute("data-theme", t);
        }
        document.body.id = `body-${t}`;
    }, theme);

    return await page.evaluate(() => {
        const issues = [];
        const vw = window.innerWidth;
        const docScrollW = document.documentElement.scrollWidth;

        if (docScrollW > vw) {
            issues.push(
                `documentElement.scrollWidth (${docScrollW}) > innerWidth (${vw})`
            );
        }

        const scale = window.visualViewport ? window.visualViewport.scale : 1;
        if (Math.abs(scale - 1) > 0.01) {
            issues.push(`visualViewport.scale is ${scale}, expected 1`);
        }

        const isVisible = (el) => {
            if (!(el instanceof HTMLElement)) return false;
            const style = window.getComputedStyle(el);
            if (
                style.display === "none" ||
                style.visibility === "hidden" ||
                Number(style.opacity) === 0
            ) {
                return false;
            }
            const rect = el.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
        };

        const hasHorizontalScrollAncestor = (el) => {
            let cur = el.parentElement;
            while (
                cur &&
                cur !== document.body &&
                cur !== document.documentElement
            ) {
                const st = window.getComputedStyle(cur);
                if (
                    st.overflowX === "auto" ||
                    st.overflowX === "scroll" ||
                    st.overflowX === "hidden"
                ) {
                    const r = cur.getBoundingClientRect();
                    if (r.left >= -1 && r.right <= vw + 1) {
                        return true;
                    }
                }
                cur = cur.parentElement;
            }
            return false;
        };

        const allElements = Array.from(document.querySelectorAll("*"));
        for (const el of allElements) {
            if (!isVisible(el)) continue;
            const rect = el.getBoundingClientRect();
            if (rect.left < -1.5 || rect.right > vw + 1.5) {
                if (!hasHorizontalScrollAncestor(el)) {
                    const tag = el.tagName.toLowerCase();
                    const id = el.id ? `#${el.id}` : "";
                    const cls =
                        typeof el.className === "string" && el.className.trim()
                            ? `.${el.className.trim().split(/\s+/).join(".")}`
                            : "";
                    issues.push(
                        `element ${tag}${id}${cls} overflows viewport: left=${rect.left.toFixed(1)}, right=${rect.right.toFixed(1)}, vw=${vw}`
                    );
                    break;
                }
            }
        }

        // Sibling buttons in one row must have equal heights
        const parentsChecked = new Set();
        const buttons = Array.from(
            document.querySelectorAll("button, .button")
        ).filter(isVisible);

        for (const btn of buttons) {
            const parent = btn.parentElement;
            if (!parent || parentsChecked.has(parent)) continue;
            parentsChecked.add(parent);

            const directButtons = Array.from(parent.children).filter(
                (ch) =>
                    (ch.tagName === "BUTTON" ||
                        ch.classList.contains("button")) &&
                    isVisible(ch)
            );
            if (directButtons.length < 2) continue;

            for (let i = 0; i < directButtons.length; i++) {
                for (let j = i + 1; j < directButtons.length; j++) {
                    const r1 = directButtons[i].getBoundingClientRect();
                    const r2 = directButtons[j].getBoundingClientRect();
                    // Same row if vertical centers / tops align within 4px
                    if (Math.abs(r1.top - r2.top) < 4) {
                        if (Math.abs(r1.height - r2.height) > 1.5) {
                            issues.push(
                                `sibling buttons in same row have unequal heights: ${r1.height.toFixed(1)}px vs ${r2.height.toFixed(1)}px`
                            );
                        }
                    }
                }
            }
        }

        // Coarse pointer touch targets >= 44px high
        const isCoarse = window.matchMedia("(pointer: coarse)").matches;
        if (isCoarse) {
            const targets = Array.from(
                document.querySelectorAll(
                    "button, .button, a.sidebar-tab, a.subnav-tab, a.back-button, input, textarea, select"
                )
            ).filter(isVisible);

            for (const t of targets) {
                const r = t.getBoundingClientRect();
                if (r.height < 43.5) {
                    const tag = t.tagName.toLowerCase();
                    const id = t.id ? `#${t.id}` : "";
                    issues.push(
                        `coarse touch target ${tag}${id} height is ${r.height.toFixed(1)}px (< 44px)`
                    );
                    break;
                }
            }
        }

        // Check no leaf text container is unintentionally clipped horizontally
        for (const el of allElements) {
            if (!isVisible(el)) continue;
            if (el.children.length > 0) continue;
            if (!el.textContent || !el.textContent.trim()) continue;
            if (
                el.closest(
                    "input, textarea, select, pre, code, .switcher, #sidebar-tabs"
                )
            ) {
                continue;
            }
            const st = window.getComputedStyle(el);
            if (st.overflowX === "auto" || st.overflowX === "scroll") continue;
            if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2) {
                const tag = el.tagName.toLowerCase();
                issues.push(
                    `text clipped in ${tag}: scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth} ("${el.textContent.trim().slice(0, 30)}")`
                );
                break;
            }
        }

        return issues;
    });
}

async function runSwipeTests(browser) {
    const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
    });
    const page = await context.newPage();

    await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });

    // Swipe left on #content -> should navigate to /notes
    await page.evaluate(() => {
        const content = document.getElementById("content");
        if (!content) throw new Error("#content not found");

        const mkTouch = (x, y) =>
            new Touch({
                identifier: 1,
                target: content,
                clientX: x,
                clientY: y,
                pageX: x,
                pageY: y,
            });

        content.dispatchEvent(
            new TouchEvent("touchstart", {
                bubbles: true,
                touches: [mkTouch(300, 320)],
                changedTouches: [mkTouch(300, 320)],
            })
        );
        content.dispatchEvent(
            new TouchEvent("touchmove", {
                bubbles: true,
                touches: [mkTouch(120, 325)],
                changedTouches: [mkTouch(120, 325)],
            })
        );
        content.dispatchEvent(
            new TouchEvent("touchend", {
                bubbles: true,
                touches: [],
                changedTouches: [mkTouch(120, 325)],
            })
        );
    });

    await page.waitForURL((url) => url.pathname === "/notes", {
        timeout: 5000,
    });

    // Swipe right on #content -> should navigate back to /
    await page.evaluate(() => {
        const content = document.getElementById("content");
        if (!content) throw new Error("#content not found");

        const mkTouch = (x, y) =>
            new Touch({
                identifier: 2,
                target: content,
                clientX: x,
                clientY: y,
                pageX: x,
                pageY: y,
            });

        content.dispatchEvent(
            new TouchEvent("touchstart", {
                bubbles: true,
                touches: [mkTouch(100, 320)],
                changedTouches: [mkTouch(100, 320)],
            })
        );
        content.dispatchEvent(
            new TouchEvent("touchmove", {
                bubbles: true,
                touches: [mkTouch(290, 322)],
                changedTouches: [mkTouch(290, 322)],
            })
        );
        content.dispatchEvent(
            new TouchEvent("touchend", {
                bubbles: true,
                touches: [],
                changedTouches: [mkTouch(290, 322)],
            })
        );
    });

    await page.waitForURL((url) => url.pathname === "/", {
        timeout: 5000,
    });

    // Navigate to PageNav route /tools/links and swipe left -> /tools/qr
    await page.goto(`${BASE_URL}/tools/links`, { waitUntil: "networkidle" });
    await page.evaluate(() => {
        const content = document.getElementById("content");
        if (!content) throw new Error("#content not found");

        const mkTouch = (x, y) =>
            new Touch({
                identifier: 3,
                target: content,
                clientX: x,
                clientY: y,
                pageX: x,
                pageY: y,
            });

        content.dispatchEvent(
            new TouchEvent("touchstart", {
                bubbles: true,
                touches: [mkTouch(300, 320)],
                changedTouches: [mkTouch(300, 320)],
            })
        );
        content.dispatchEvent(
            new TouchEvent("touchmove", {
                bubbles: true,
                touches: [mkTouch(110, 322)],
                changedTouches: [mkTouch(110, 322)],
            })
        );
        content.dispatchEvent(
            new TouchEvent("touchend", {
                bubbles: true,
                touches: [],
                changedTouches: [mkTouch(110, 322)],
            })
        );
    });

    await page.waitForURL((url) => url.pathname === "/tools/qr", {
        timeout: 5000,
    });

    await context.close();
}

async function main() {
    const spawned = await ensureServer(BASE_URL);
    const browser = await chromium.launch({ headless: true });
    const failures = [];

    try {
        // 1. Coarse pointer viewports (mobile, tablet, landscape mobile)
        const coarseCtx = await browser.newContext({
            viewport: { width: 390, height: 844 },
            hasTouch: true,
            isMobile: true,
        });
        const coarsePage = await coarseCtx.newPage();

        for (const route of ROUTES) {
            await coarsePage.setViewportSize({ width: 390, height: 844 });
            await coarsePage.goto(`${BASE_URL}${route}`, {
                waitUntil: "networkidle",
            });

            for (const [w, h] of COARSE_VIEWPORTS) {
                await coarsePage.setViewportSize({ width: w, height: h });
                // If PageNav redirected /tools/* on resize, ensure we stay on the target route
                if (new URL(coarsePage.url()).pathname !== route) {
                    await coarsePage.goto(`${BASE_URL}${route}`, {
                        waitUntil: "networkidle",
                    });
                }
                for (const theme of THEMES) {
                    const issues = await inspectPageAtViewport(
                        coarsePage,
                        route,
                        w,
                        h,
                        theme
                    );
                    for (const issue of issues) {
                        failures.push(
                            `[coarse ${w}x${h} ${theme} ${route}] ${issue}`
                        );
                    }
                }
            }
        }
        await coarseCtx.close();

        // 2. Fine pointer viewports (desktop)
        const fineCtx = await browser.newContext({
            viewport: { width: 1280, height: 720 },
            hasTouch: false,
            isMobile: false,
        });
        const finePage = await fineCtx.newPage();

        for (const route of ROUTES) {
            await finePage.setViewportSize({ width: 1280, height: 720 });
            await finePage.goto(`${BASE_URL}${route}`, {
                waitUntil: "networkidle",
            });

            for (const [w, h] of FINE_VIEWPORTS) {
                await finePage.setViewportSize({ width: w, height: h });
                for (const theme of THEMES) {
                    const issues = await inspectPageAtViewport(
                        finePage,
                        route,
                        w,
                        h,
                        theme
                    );
                    for (const issue of issues) {
                        failures.push(
                            `[fine ${w}x${h} ${theme} ${route}] ${issue}`
                        );
                    }
                }
            }
        }
        await fineCtx.close();

        // 3. Mobile swipe tab navigation test
        await runSwipeTests(browser);
    } finally {
        await browser.close();
        if (spawned) {
            spawned.kill("SIGTERM");
        }
    }

    if (failures.length > 0) {
        console.error(`Layout matrix failed with ${failures.length} issue(s):`);
        for (const f of failures.slice(0, 30)) {
            console.error("  -", f);
        }
        process.exit(1);
    }

    console.log(
        `Layout matrix passed: ${ROUTES.length} routes x ${COARSE_VIEWPORTS.length + FINE_VIEWPORTS.length} viewports x ${THEMES.length} themes + mobile swipe test.`
    );
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
