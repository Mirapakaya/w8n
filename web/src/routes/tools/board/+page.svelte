<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { browser } from "$app/environment";
    import { page } from "$app/state";
    import { replaceState } from "$app/navigation";
    import { io, type Socket } from "socket.io-client";
    import { t } from "$lib/i18n/translations";
    import { openFile } from "$lib/download";
    import { hapticSwitch, hapticConfirm } from "$lib/haptics";
    import {
        randomShortCode,
        createSecretKeyString,
        GroupRatchetSession,
        type GroupJoinAnnouncement,
        type GroupSenderKeyWelcome,
        type GroupRatchetPacket,
    } from "@w8n/core";
    import { saveBoardSnapshot, loadBoardSnapshot } from "$lib/api";

    import ToolPage from "$components/tools/ToolPage.svelte";
    import Switcher from "$components/buttons/Switcher.svelte";
    import ButtonRow from "$components/buttons/ButtonRow.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";

    import IconTrash from "@tabler/icons-svelte/IconTrash.svelte";
    import IconDownload from "@tabler/icons-svelte/IconDownload.svelte";
    import IconCopy from "@tabler/icons-svelte/IconCopy.svelte";

    interface StrokeSegment {
        x0: number;
        y0: number;
        x1: number;
        y1: number;
        color: string;
        size: number;
    }

    let canvas: HTMLCanvasElement | undefined = $state();
    let roomCode = $state(randomShortCode(6));
    let roomKey = $state("");
    let strokeColor = $state("#e1394b");
    let strokeSize = $state(3);
    let drawing = false;
    let lastX = 0;
    let lastY = 0;
    let socket: Socket | null = null;
    let ratchetSession: GroupRatchetSession | null = null;
    const memberSocketMap = new Map<string, string>();
    let pendingSegments: StrokeSegment[] = [];
    let batchTimer: ReturnType<typeof setTimeout> | null = null;

    const colors = [
        { label: "red", hex: "#e1394b" },
        { label: "green", hex: "#39a95b" },
        { label: "blue", hex: "#268bd2" },
        { label: "white", hex: "#e5e5e5" },
    ];
    const strokeSizes = [2, 4, 8];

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

    const flushPendingSegments = () => {
        if (batchTimer) {
            clearTimeout(batchTimer);
            batchTimer = null;
        }
        if (pendingSegments.length === 0 || !ratchetSession || !socket) return;
        const batch = pendingSegments.splice(0, pendingSegments.length);
        try {
            const packet = ratchetSession.encryptRatchetText(
                JSON.stringify({ segments: batch }),
                "board"
            );
            socket.emit("wb-draw", {
                room: `wb_${roomCode}`,
                packet,
            });
        } catch {
            // Skip failed batch encryption
        }
    };

    const queueStrokeSegment = (seg: StrokeSegment) => {
        pendingSegments.push(seg);
        if (pendingSegments.length >= 16) {
            flushPendingSegments();
            return;
        }
        if (!batchTimer) {
            batchTimer = setTimeout(() => {
                flushPendingSegments();
            }, 24);
        }
    };

    const joinBoardRoom = async (code: string, key: string) => {
        const clean = code.trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24);
        if (!clean || !key) return;
        roomCode = clean;
        roomKey = key;
        const wbRoom = `wb_${roomCode}`;

        memberSocketMap.clear();
        ratchetSession = new GroupRatchetSession(
            roomKey,
            `board-${randomShortCode(4).toLowerCase()}`
        );

        socket?.emit("join-room", {
            room: wbRoom,
            memberId: ratchetSession.memberId,
        });
        socket?.emit("group-announce", {
            room: wbRoom,
            announcement: ratchetSession.createJoinAnnouncement(),
            replyRequested: true,
        });

        const snap = await loadBoardSnapshot(wbRoom, roomKey);
        if (snap.dataUrl) {
            restoreDataUrl(snap.dataUrl);
        }
    };

    onMount(async () => {
        if (!browser) return;
        const rawHash = page.url.hash.replace(/^#/, "").trim();
        if (rawHash && rawHash.includes(".")) {
            const [c, k] = rawHash.split(".");
            roomCode =
                c.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || roomCode;
            roomKey = k.trim();
        } else if (rawHash) {
            roomCode =
                rawHash.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) ||
                roomCode;
            roomKey = await createSecretKeyString();
        } else {
            roomKey = await createSecretKeyString();
        }

        try {
            replaceState(`/tools/board#${roomCode}.${roomKey}`, {});
        } catch {
            window.location.hash = `${roomCode}.${roomKey}`;
        }

        socket = io({
            path: "/socket.io",
            transports: ["websocket", "polling"],
        });

        socket.on("connect", () => {
            joinBoardRoom(roomCode, roomKey);
        });

        socket.on(
            "group-announce",
            (payload: {
                fromSocketId?: string;
                announcement: GroupJoinAnnouncement;
                replyRequested?: boolean;
            }) => {
                if (!ratchetSession || !payload?.announcement) return;
                if (payload.announcement.memberId === ratchetSession.memberId) {
                    return;
                }
                const valid = ratchetSession.verifyAndStorePeerAnnouncement(
                    payload.announcement
                );
                if (!valid) return;

                if (payload.fromSocketId) {
                    memberSocketMap.set(
                        payload.announcement.memberId,
                        payload.fromSocketId
                    );
                }

                const wbRoom = `wb_${roomCode}`;
                if (payload.replyRequested !== false) {
                    socket?.emit("group-announce", {
                        room: wbRoom,
                        toSocketId: payload.fromSocketId,
                        announcement: ratchetSession.createJoinAnnouncement(),
                        replyRequested: false,
                    });
                }

                try {
                    const welcome =
                        ratchetSession.createSenderKeyWelcomeForPeer(
                            payload.announcement.memberId
                        );
                    socket?.emit("group-welcome", {
                        room: wbRoom,
                        toSocketId: payload.fromSocketId,
                        welcome,
                    });
                } catch {
                    // Peer announcement invalid
                }
            }
        );

        socket.on(
            "group-welcome",
            (payload: {
                fromSocketId?: string;
                welcome: GroupSenderKeyWelcome;
            }) => {
                if (!ratchetSession || !payload?.welcome) return;
                if (payload.welcome.toMemberId !== ratchetSession.memberId) {
                    return;
                }
                if (payload.fromSocketId) {
                    memberSocketMap.set(
                        payload.welcome.fromMemberId,
                        payload.fromSocketId
                    );
                }
                ratchetSession.acceptSenderKeyWelcome(payload.welcome);
            }
        );

        socket.on(
            "user-left",
            (payload: { id?: string; memberId?: string }) => {
                if (!ratchetSession) return;
                let departedMemberId = payload?.memberId;
                if (!departedMemberId && payload?.id) {
                    for (const [mId, sId] of memberSocketMap.entries()) {
                        if (sId === payload.id) {
                            departedMemberId = mId;
                            break;
                        }
                    }
                }
                if (departedMemberId) {
                    memberSocketMap.delete(departedMemberId);
                    const rotated =
                        ratchetSession.rotateSelfKeysForMembershipChange(
                            departedMemberId
                        );
                    const wbRoom = `wb_${roomCode}`;
                    socket?.emit("group-announce", {
                        room: wbRoom,
                        announcement: rotated.announcement,
                        replyRequested: false,
                    });
                    for (const welcome of rotated.welcomes) {
                        const targetSocket = memberSocketMap.get(
                            welcome.toMemberId
                        );
                        socket?.emit("group-welcome", {
                            room: wbRoom,
                            toSocketId: targetSocket,
                            welcome,
                        });
                    }
                }
            }
        );

        socket.on(
            "wb-draw",
            (payload: {
                fromSocketId?: string;
                packet?: GroupRatchetPacket;
            }) => {
                if (!ratchetSession || !payload?.packet) return;
                try {
                    const plainJson = ratchetSession.decryptRatchetText(
                        payload.packet
                    );
                    const decoded = JSON.parse(plainJson) as {
                        segments?: StrokeSegment[];
                        x0?: number;
                        y0?: number;
                        x1?: number;
                        y1?: number;
                        color?: string;
                        size?: number;
                    };
                    if (Array.isArray(decoded.segments)) {
                        for (const s of decoded.segments) {
                            if (
                                typeof s.x0 === "number" &&
                                typeof s.y0 === "number" &&
                                typeof s.x1 === "number" &&
                                typeof s.y1 === "number"
                            ) {
                                drawSegment(
                                    s.x0,
                                    s.y0,
                                    s.x1,
                                    s.y1,
                                    String(s.color || "#e1394b"),
                                    Number(s.size || 3)
                                );
                            }
                        }
                    } else if (
                        typeof decoded.x0 === "number" &&
                        typeof decoded.y0 === "number" &&
                        typeof decoded.x1 === "number" &&
                        typeof decoded.y1 === "number"
                    ) {
                        drawSegment(
                            decoded.x0,
                            decoded.y0,
                            decoded.x1,
                            decoded.y1,
                            String(decoded.color || "#e1394b"),
                            Number(decoded.size || 3)
                        );
                    }
                } catch {
                    // Reject unauthenticated or replayed stroke packet
                }
            }
        );

        socket.on(
            "wb-clear",
            (payload: {
                fromSocketId?: string;
                packet?: GroupRatchetPacket;
            }) => {
                if (!ratchetSession || !payload?.packet) return;
                try {
                    const plainJson = ratchetSession.decryptRatchetText(
                        payload.packet
                    );
                    const decoded = JSON.parse(plainJson) as {
                        action?: string;
                    };
                    if (decoded?.action === "clear") {
                        clearCanvasLocal();
                    }
                } catch {
                    // Reject unauthenticated clear packet
                }
            }
        );
    });

    onDestroy(() => {
        if (batchTimer) {
            clearTimeout(batchTimer);
            batchTimer = null;
        }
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
        queueStrokeSegment({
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
        flushPendingSegments();
        if (canvas && roomKey) {
            const dataUrl = canvas.toDataURL("image/png");
            saveBoardSnapshot(`wb_${roomCode}`, dataUrl, roomKey).catch(
                () => {}
            );
        }
    };

    const clearBoard = () => {
        hapticSwitch();
        flushPendingSegments();
        clearCanvasLocal();
        if (ratchetSession && socket) {
            try {
                const packet = ratchetSession.encryptRatchetText(
                    JSON.stringify({ action: "clear", ts: Date.now() }),
                    "board"
                );
                socket.emit("wb-clear", {
                    room: `wb_${roomCode}`,
                    packet,
                });
            } catch {
                // Skip if session not initialized
            }
        }
        if (canvas && roomKey) {
            saveBoardSnapshot(
                `wb_${roomCode}`,
                canvas.toDataURL("image/png"),
                roomKey
            ).catch(() => {});
        }
    };

    const copyBoardLink = async () => {
        if (!browser || !roomCode || !roomKey) return;
        const url = `${window.location.origin}/tools/board#${roomCode}.${roomKey}`;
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

<ToolPage
    id="board"
    title={$t("tools.page.board")}
    subtitle={$t("tools.board.description")}
>
    <div class="board-stack">
        <div class="board-switchers">
            <Switcher>
                {#each colors as c}
                    <ActionButton
                        id="board-color-{c.label}"
                        active={strokeColor === c.hex}
                        click={() => {
                            hapticSwitch();
                            strokeColor = c.hex;
                        }}
                    >
                        <span>{c.label}</span>
                    </ActionButton>
                {/each}
            </Switcher>

            <Switcher>
                {#each strokeSizes as sz}
                    <ActionButton
                        id="board-size-{sz}"
                        active={strokeSize === sz}
                        click={() => {
                            hapticSwitch();
                            strokeSize = sz;
                        }}
                    >
                        <span>{sz}px</span>
                    </ActionButton>
                {/each}
            </Switcher>
        </div>

        <ButtonRow>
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
        </ButtonRow>

        <canvas
            class="board-canvas"
            data-no-swipe="true"
            bind:this={canvas}
            width="640"
            height="360"
            onpointerdown={onPointerDown}
            onpointermove={onPointerMove}
            onpointerup={onPointerUp}
            onpointerleave={onPointerUp}
        ></canvas>
    </div>
</ToolPage>

<style>
    .board-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
    }

    .board-switchers {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        min-width: 0;
    }

    .board-canvas {
        box-sizing: border-box;
        display: block;
        width: 100%;
        max-width: 100%;
        height: auto;
        aspect-ratio: 16 / 9;
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        touch-action: none;
        cursor: crosshair;
    }
</style>
