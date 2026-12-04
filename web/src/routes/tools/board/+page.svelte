<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { browser } from "$app/environment";
    import { page } from "$app/state";
    import { io, type Socket } from "socket.io-client";
    import { t } from "$lib/i18n/translations";
    import { openFile } from "$lib/download";
    import { hapticSwitch, hapticConfirm } from "$lib/haptics";
    import { randomShortCode } from "@w8n/core";
    import { saveBoardSnapshot, loadBoardSnapshot } from "$lib/api";

    import SettingsCategory from "$components/settings/SettingsCategory.svelte";
    import Switcher from "$components/buttons/Switcher.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";

    import IconTrash from "@tabler/icons-svelte/IconTrash.svelte";
    import IconDownload from "@tabler/icons-svelte/IconDownload.svelte";
    import IconCopy from "@tabler/icons-svelte/IconCopy.svelte";

    let canvas: HTMLCanvasElement | undefined = $state();
    let roomCode = $state(randomShortCode(6));
    let strokeColor = $state("#e1394b");
    let strokeSize = $state(3);
    let drawing = false;
    let lastX = 0;
    let lastY = 0;
    let socket: Socket | null = null;

    const colors = [
        { label: "red", hex: "#e1394b" },
        { label: "green", hex: "#39a95b" },
        { label: "blue", hex: "#268bd2" },
        { label: "white", hex: "#e5e5e5" },
    ];

    const drawSegment = (
        x0: number,
        y0: number,
        x1: number,
        y1: number,
        color: string,
        size: number
    ) => {
        const ctx = canvas?.getContext("2d");
        if (!ctx) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
    };

    const clearCanvasLocal = () => {
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
    };

    const restoreDataUrl = (dataUrl: string | null) => {
        if (!dataUrl || !canvas || !browser) return;
        const img = new Image();
        img.onload = () => {
            const ctx = canvas?.getContext("2d");
            if (!ctx || !canvas) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = dataUrl;
    };

    const joinBoardRoom = async (code: string) => {
        const clean = code.trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24);
        if (!clean) return;
        roomCode = clean;
        socket?.emit("join-room", `wb_${roomCode}`);
        const snap = await loadBoardSnapshot(`wb_${roomCode}`);
        if (snap.dataUrl) {
            restoreDataUrl(snap.dataUrl);
        }
    };

    onMount(() => {
        if (!browser) return;
        const hashCode = page.url.hash.replace(/^#/, "").trim();
        if (hashCode) {
            roomCode = hashCode.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || roomCode;
        }
        socket = io({
            path: "/socket.io",
            transports: ["websocket", "polling"],
        });
        socket.on("connect", () => {
            joinBoardRoom(roomCode);
        });
        socket.on(
            "wb-draw",
            (s: {
                x0: number;
                y0: number;
                x1: number;
                y1: number;
                color: string;
                size: number;
            }) => {
                drawSegment(s.x0, s.y0, s.x1, s.y1, s.color, s.size);
            }
        );
        socket.on("wb-clear", () => {
            clearCanvasLocal();
        });
    });

    onDestroy(() => {
        socket?.disconnect();
    });

    const getCoords = (e: PointerEvent) => {
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY,
        };
    };

    const onPointerDown = (e: PointerEvent) => {
        drawing = true;
        const pt = getCoords(e);
        lastX = pt.x;
        lastY = pt.y;
    };

    const onPointerMove = (e: PointerEvent) => {
        if (!drawing) return;
        const pt = getCoords(e);
        drawSegment(lastX, lastY, pt.x, pt.y, strokeColor, strokeSize);
        socket?.emit("wb-draw", {
            room: `wb_${roomCode}`,
            x0: lastX,
            y0: lastY,
            x1: pt.x,
            y1: pt.y,
            color: strokeColor,
            size: strokeSize,
        });
        lastX = pt.x;
        lastY = pt.y;
    };

    const onPointerUp = () => {
        if (!drawing) return;
        drawing = false;
        if (canvas) {
            const dataUrl = canvas.toDataURL("image/png");
            saveBoardSnapshot(`wb_${roomCode}`, dataUrl).catch(() => {});
        }
    };

    const clearBoard = () => {
        hapticSwitch();
        clearCanvasLocal();
        socket?.emit("wb-clear", `wb_${roomCode}`);
        if (canvas) {
            saveBoardSnapshot(`wb_${roomCode}`, canvas.toDataURL("image/png")).catch(() => {});
        }
    };

    const copyBoardLink = async () => {
        if (!browser) return;
        const url = `${window.location.origin}/tools/board#${roomCode}`;
        await navigator.clipboard?.writeText(url);
        hapticConfirm();
    };

    const exportPng = () => {
        if (!canvas) return;
        canvas.toBlob((blob) => {
            if (!blob) return;
            const file = new File([blob], `w8n-board-${roomCode}.png`, {
                type: "image/png",
            });
            openFile(file);
            hapticConfirm();
        }, "image/png");
    };
</script>

<SettingsCategory sectionId="board" title={$t("tools.page.board")}>
    <div class="subtext">{$t("tools.board.description")}</div>

    <div class="board-stack">
        <div class="board-toolbar">
            <Switcher>
                {#each colors as c}
                    <button
                        class="button"
                        class:active={strokeColor === c.hex}
                        onclick={() => {
                            hapticSwitch();
                            strokeColor = c.hex;
                        }}
                    >
                        {c.label}
                    </button>
                {/each}
            </Switcher>

            <Switcher>
                {#each [2, 4, 8] as sz}
                    <button
                        class="button"
                        class:active={strokeSize === sz}
                        onclick={() => {
                            hapticSwitch();
                            strokeSize = sz;
                        }}
                    >
                        {sz}px
                    </button>
                {/each}
            </Switcher>

            <div class="board-actions">
                <ActionButton id="copy-board-room" click={copyBoardLink}>
                    <IconCopy />
                    <span>room {roomCode}</span>
                </ActionButton>
                <ActionButton id="clear-board" click={clearBoard}>
                    <IconTrash />
                    <span>clear</span>
                </ActionButton>
                <ActionButton id="export-board" click={exportPng}>
                    <IconDownload />
                    <span>{$t("button.download")}</span>
                </ActionButton>
            </div>
        </div>

        <canvas
            class="board-canvas"
            bind:this={canvas}
            width="640"
            height="360"
            onpointerdown={onPointerDown}
            onpointermove={onPointerMove}
            onpointerup={onPointerUp}
            onpointerleave={onPointerUp}
        ></canvas>
    </div>
</SettingsCategory>

<style>
    .board-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .board-toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
    }

    .board-actions {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
    }

    .board-canvas {
        width: 100%;
        aspect-ratio: 16 / 9;
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        touch-action: none;
        cursor: crosshair;
    }
</style>
