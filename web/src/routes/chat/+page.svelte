<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { page } from "$app/state";
    import { goto } from "$app/navigation";
    import { browser } from "$app/environment";
    import { io, type Socket } from "socket.io-client";
    import { t } from "$lib/i18n/translations";

    import { hapticConfirm, hapticSwitch } from "$lib/haptics";
    import { createDialog } from "$lib/state/dialogs";
    import type { MascotMood } from "$lib/types/mascot";

    import {
        randomShortCode,
        createSecretKeyString,
        GroupRatchetSession,
        type GroupJoinAnnouncement,
        type GroupSenderKeyWelcome,
        type GroupRatchetPacket,
    } from "@w8n/core";

    import Mascot from "$components/misc/Mascot.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";
    import BulletExplain from "$components/misc/BulletExplain.svelte";

    import IconMessages from "@tabler/icons-svelte/IconMessages.svelte";
    import IconLock from "@tabler/icons-svelte/IconLock.svelte";
    import IconFlame from "@tabler/icons-svelte/IconFlame.svelte";
    import IconSend from "@tabler/icons-svelte/IconSend.svelte";
    import IconCopy from "@tabler/icons-svelte/IconCopy.svelte";
    import IconRefresh from "@tabler/icons-svelte/IconRefresh.svelte";

    interface ChatMessage {
        id: string;
        sender: string;
        text: string;
        timestamp: number;
        self?: boolean;
    }

    let mood: MascotMood = $state("smile");
    let roomCode = $state("");
    let roomKey = $state("");
    let alias = $state(`melon-${randomShortCode(4).toLowerCase()}`);
    let draft = $state("");
    let connected = $state(false);
    let messages: ChatMessage[] = $state([]);

    let socket: Socket | null = null;
    let ratchetSession: GroupRatchetSession | null = null;
    const memberSocketMap = new Map<string, string>();

    const connectToRoom = (code: string, key: string) => {
        if (!browser || !code || !key) return;
        socket?.disconnect();
        memberSocketMap.clear();
        ratchetSession = new GroupRatchetSession(key, alias);

        socket = io({
            path: "/socket.io",
            transports: ["websocket", "polling"],
        });

        socket.on("connect", () => {
            if (!ratchetSession) return;
            connected = true;
            socket?.emit("join-room", {
                room: code,
                memberId: ratchetSession.memberId,
            });
            socket?.emit("group-announce", {
                room: code,
                announcement: ratchetSession.createJoinAnnouncement(),
                replyRequested: true,
            });
            mood = "smile";
        });

        socket.on("disconnect", () => {
            connected = false;
        });

        socket.on("user-joined", () => {
            messages = [
                ...messages,
                {
                    id: randomShortCode(8),
                    sender: "system",
                    text: "a participant joined the room",
                    timestamp: Date.now(),
                },
            ];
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

                if (payload.replyRequested !== false) {
                    socket?.emit("group-announce", {
                        room: code,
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
                        room: code,
                        toSocketId: payload.fromSocketId,
                        welcome,
                    });
                } catch {
                    // Peer announcement was invalid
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
                    socket?.emit("group-announce", {
                        room: code,
                        announcement: rotated.announcement,
                        replyRequested: false,
                    });
                    for (const welcome of rotated.welcomes) {
                        const targetSocket = memberSocketMap.get(
                            welcome.toMemberId
                        );
                        socket?.emit("group-welcome", {
                            room: code,
                            toSocketId: targetSocket,
                            welcome,
                        });
                    }
                }
            }
        );

        socket.on("room-nuked", () => {
            messages = [];
            mood = "fast";
        });

        socket.on(
            "chat-msg",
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
                        id?: string;
                        sender?: string;
                        text?: string;
                        timestamp?: number;
                    };
                    if (!decoded || typeof decoded.text !== "string") return;
                    messages = [
                        ...messages,
                        {
                            id: decoded.id || randomShortCode(8),
                            sender:
                                decoded.sender ||
                                payload.packet.senderId ||
                                "peer",
                            text: decoded.text,
                            timestamp:
                                decoded.timestamp ||
                                Date.now(),
                        },
                    ];
                } catch {
                    // Reject unauthenticated or replayed packet
                }
            }
        );
    };

    const startNewRoom = async () => {
        hapticSwitch();
        roomCode = randomShortCode(8);
        roomKey = await createSecretKeyString();
        messages = [];
        if (browser) {
            goto(`/chat#${roomCode}.${roomKey}`, {
                replaceState: true,
                noScroll: true,
                keepFocus: true,
            });
        }
        connectToRoom(roomCode, roomKey);
    };

    onMount(async () => {
        if (!browser) return;
        const hash = page.url.hash.replace(/^#/, "").trim();
        if (hash && hash.includes(".")) {
            const [c, k] = hash.split(".");
            roomCode = c;
            roomKey = k;
            connectToRoom(roomCode, roomKey);
        } else {
            await startNewRoom();
        }
    });

    onDestroy(() => {
        socket?.disconnect();
    });

    const sendMessage = () => {
        const text = draft.trim();
        if (!text || !roomCode || !roomKey || !ratchetSession) return;
        draft = "";

        const msgId = randomShortCode(8);
        const now = Date.now();
        messages = [
            ...messages,
            {
                id: msgId,
                sender: alias,
                text,
                timestamp: now,
                self: true,
            },
        ];

        try {
            const packet = ratchetSession.encryptRatchetText(
                JSON.stringify({
                    id: msgId,
                    sender: alias,
                    text,
                    timestamp: now,
                }),
                "chat"
            );
            socket?.emit("chat-msg", {
                room: roomCode,
                packet,
            });
        } catch {
            mood = "error";
        }
    };

    const copyInviteLink = async () => {
        if (!browser || !roomCode || !roomKey) return;
        const invite = `${window.location.origin}/chat#${roomCode}.${roomKey}`;
        await navigator.clipboard?.writeText(invite);
        hapticConfirm();
        createDialog({
            id: "chat-invite",
            type: "saving",
            url: invite,
            bodyText: `room ${roomCode}`,
        });
    };

    const nukeRoom = () => {
        hapticSwitch();
        messages = [];
        socket?.emit("nuke-room", roomCode);
        mood = "fast";
    };
</script>

<svelte:head>
    <title>{$t("tabs.chat")} ~ {$t("general.w8n")}</title>
    <meta
        property="og:title"
        content="{$t('tabs.chat')} ~ {$t('general.w8n')}"
    />
</svelte:head>

<div id="chat-page-container" class="center-column-container">
    <main id="chat-main-content" tabindex="-1" data-first-focus>
        <Mascot {mood} />

        <div class="chat-shell">
            <div class="room-bar">
                <div class="room-badge">
                    <span class="dot" class:online={connected}></span>
                    <span>room: {roomCode || "---"}</span>
                </div>
                <div class="room-actions">
                    <ActionButton id="copy-room" click={copyInviteLink}>
                        <IconCopy />
                        <span>invite link</span>
                    </ActionButton>
                    <ActionButton id="new-room" click={startNewRoom}>
                        <IconRefresh />
                        <span>new room</span>
                    </ActionButton>
                    <ActionButton id="nuke-room" click={nukeRoom}>
                        <IconFlame />
                        <span>wipe</span>
                    </ActionButton>
                </div>
            </div>

            <div class="message-list" aria-live="polite">
                {#if messages.length === 0}
                    <div class="empty-hint subtext">
                        share the invite link to start chatting. messages are
                        encrypted in your browser with the room key in the url
                        hash.
                    </div>
                {/if}
                {#each messages as msg (msg.id)}
                    <div class="message-row" class:self={msg.self}>
                        <span class="sender">{msg.sender}:</span>
                        <span class="body">{msg.text}</span>
                    </div>
                {/each}
            </div>

            <div class="composer-row">
                <input
                    class="chat-input"
                    bind:value={draft}
                    placeholder="write a message..."
                    maxlength="2000"
                    onkeydown={(e) => {
                        if (e.key === "Enter") sendMessage();
                    }}
                />
                <ActionButton id="send-chat" click={sendMessage}>
                    <IconSend />
                    <span>send</span>
                </ActionButton>
            </div>
        </div>

        <div class="explainer">
            <BulletExplain
                title={$t("chat.bullet.purpose.title")}
                description={$t("chat.bullet.purpose.description")}
                icon={IconMessages}
            />
            <BulletExplain
                title={$t("chat.bullet.ephemeral.title")}
                description={$t("chat.bullet.ephemeral.description")}
                icon={IconFlame}
            />
            <BulletExplain
                title={$t("chat.bullet.privacy.title")}
                description={$t("chat.bullet.privacy.description")}
                icon={IconLock}
            />
        </div>
    </main>
</div>

<style>
    #chat-page-container {
        justify-content: unset;
        padding: calc(var(--padding) * 2);
    }

    #chat-main-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        max-width: 600px;
        width: 100%;
        gap: calc(var(--padding) * 2);
        margin: auto;
    }

    .chat-shell {
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 8px;
    }

    .room-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
    }

    .room-badge {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: var(--font-mono);
        font-size: 13px;
        color: var(--secondary);
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        padding: 8px 12px;
        border-radius: var(--border-radius);
    }

    .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--gray);
    }

    .dot.online {
        background: var(--green);
    }

    .room-actions {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
    }

    .message-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        padding: 14px;
        min-height: 180px;
        max-height: 280px;
        overflow-y: auto;
    }

    .message-row {
        display: flex;
        gap: 8px;
        font-size: 13.5px;
        line-height: 1.45;
        word-break: break-word;
    }

    .message-row .sender {
        font-family: var(--font-mono);
        color: var(--gray);
        font-weight: 600;
    }

    .message-row.self .sender {
        color: var(--blue);
    }

    .message-row .body {
        color: var(--secondary);
    }

    .composer-row {
        display: flex;
        gap: 6px;
    }

    .chat-input {
        flex: 1;
        background: var(--button);
        color: var(--secondary);
        box-shadow: var(--button-box-shadow);
        border: none;
        border-radius: var(--border-radius);
        padding: 10px 14px;
        font-size: 13.5px;
        font-weight: 500;
    }

    .chat-input:focus {
        outline: 2px solid var(--secondary);
        outline-offset: -1px;
    }

    .explainer {
        display: flex;
        flex-direction: column;
        gap: calc(var(--padding) * 1.5);
        width: 100%;
    }
</style>
