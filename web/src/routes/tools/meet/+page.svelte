<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { browser } from "$app/environment";
    import { page } from "$app/state";
    import { replaceState } from "$app/navigation";
    import { io, type Socket } from "socket.io-client";
    import { t } from "$lib/i18n/translations";
    import { hapticSwitch, hapticConfirm } from "$lib/haptics";
    import {
        randomShortCode,
        createSecretKeyString,
        GroupRatchetSession,
        attachMeetEncodedTransform,
        type GroupJoinAnnouncement,
        type GroupSenderKeyWelcome,
        type GroupRatchetPacket,
    } from "@w8n/core";
    import { acquireMeetIceServers } from "$lib/api";

    import ToolPage from "$components/tools/ToolPage.svelte";
    import ButtonRow from "$components/buttons/ButtonRow.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";

    import IconVideo from "@tabler/icons-svelte/IconVideo.svelte";
    import IconMicrophone from "@tabler/icons-svelte/IconMicrophone.svelte";
    import IconCopy from "@tabler/icons-svelte/IconCopy.svelte";
    import IconPlayerStop from "@tabler/icons-svelte/IconPlayerStop.svelte";

    const MAX_REMOTE_PEERS = 3; // 4 participants total (local + up to 3 remote peers)

    interface RemotePeerTile {
        peerSocketId: string;
        memberId: string;
        stream: MediaStream;
    }

    interface MeshPeerEntry {
        peerSocketId: string;
        memberId: string;
        pc: RTCPeerConnection;
        makingOffer: boolean;
    }

    let roomCode = $state(randomShortCode(8));
    let roomKey = $state("");
    let active = $state(false);
    let micMuted = $state(false);
    let camHidden = $state(false);
    let statusText = $state("ready to start local camera & microphone");

    let localVideo: HTMLVideoElement | undefined = $state();
    let remoteTiles: RemotePeerTile[] = $state([]);

    let localStream: MediaStream | null = null;
    let socket: Socket | null = null;
    let ratchetSession: GroupRatchetSession | null = null;
    let iceServersConfig: RTCIceServer[] = [];
    const meshPeers = new Map<string, MeshPeerEntry>();
    const memberSocketMap = new Map<string, string>();

    function bindStreamAction(node: HTMLVideoElement, stream: MediaStream) {
        node.srcObject = stream;
        return {
            update(nextStream: MediaStream) {
                if (node.srcObject !== nextStream) {
                    node.srcObject = nextStream;
                }
            },
            destroy() {
                node.srcObject = null;
            },
        };
    }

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
            replaceState(`/tools/meet#${roomCode}.${roomKey}`, {});
        } catch {
            window.location.hash = `${roomCode}.${roomKey}`;
        }
    });

    const removePeerConnection = (peerSocketId: string) => {
        const entry = meshPeers.get(peerSocketId);
        if (entry) {
            entry.pc.close();
            meshPeers.delete(peerSocketId);
            memberSocketMap.delete(entry.memberId);
        }
        remoteTiles = remoteTiles.filter(
            (tile) => tile.peerSocketId !== peerSocketId
        );
        if (active) {
            statusText =
                remoteTiles.length > 0
                    ? `connected in room ${roomCode} (${remoteTiles.length + 1}/4 peers)`
                    : `in room ${roomCode} — waiting for peers (1/4)`;
        }
    };

    const cleanup = () => {
        for (const entry of meshPeers.values()) {
            entry.pc.close();
        }
        meshPeers.clear();
        memberSocketMap.clear();
        remoteTiles = [];
        socket?.disconnect();
        socket = null;
        ratchetSession = null;
        if (localStream) {
            for (const track of localStream.getTracks()) {
                track.stop();
            }
            localStream = null;
        }
        active = false;
        statusText = "call ended";
    };

    const sendEncryptedSignal = (
        targetSocketId: string,
        signalObj: Record<string, unknown>
    ) => {
        if (!socket || !ratchetSession) return;
        try {
            const packet = ratchetSession.encryptRatchetText(
                JSON.stringify(signalObj),
                "meet"
            );
            socket.emit("rtc-signal", {
                room: `meet_${roomCode}`,
                toSocketId: targetSocketId,
                packet,
            });
        } catch {
            // Skip if session not ready
        }
    };

    const ensurePeerConnection = (
        peerSocketId: string,
        peerMemberId: string
    ): MeshPeerEntry | null => {
        const existing = meshPeers.get(peerSocketId);
        if (existing) {
            existing.memberId = peerMemberId;
            return existing;
        }
        if (meshPeers.size >= MAX_REMOTE_PEERS) {
            return null;
        }

        const rtcConfig: RTCConfiguration & {
            encodedInsertableStreams?: boolean;
        } = {
            iceServers: iceServersConfig,
            encodedInsertableStreams: true,
        };

        const pc = new RTCPeerConnection(rtcConfig);
        const entry: MeshPeerEntry = {
            peerSocketId,
            memberId: peerMemberId,
            pc,
            makingOffer: false,
        };
        meshPeers.set(peerSocketId, entry);

        if (localStream) {
            for (const track of localStream.getTracks()) {
                const sender = pc.addTrack(track, localStream);
                attachMeetEncodedTransform(
                    sender,
                    "encrypt",
                    () => ratchetSession?.getSelfMediaKey() ?? null,
                    track.kind === "video" ? 3 : 1
                );
            }
        }

        pc.ontrack = (ev) => {
            attachMeetEncodedTransform(
                ev.receiver,
                "decrypt",
                () => ratchetSession?.getPeerMediaKey(entry.memberId) ?? null,
                ev.track.kind === "video" ? 3 : 1
            );
            const stream = ev.streams[0] || new MediaStream([ev.track]);
            const existingIdx = remoteTiles.findIndex(
                (t) => t.peerSocketId === peerSocketId
            );
            if (existingIdx === -1) {
                remoteTiles = [
                    ...remoteTiles,
                    {
                        peerSocketId,
                        memberId: entry.memberId,
                        stream,
                    },
                ];
            } else {
                remoteTiles[existingIdx] = {
                    peerSocketId,
                    memberId: entry.memberId,
                    stream,
                };
            }
            statusText = `connected in room ${roomCode} (${remoteTiles.length + 1}/4 peers)`;
        };

        pc.onicecandidate = (ev) => {
            if (ev.candidate) {
                sendEncryptedSignal(peerSocketId, {
                    ice: ev.candidate,
                });
            }
        };

        pc.onconnectionstatechange = () => {
            if (
                pc.connectionState === "failed" ||
                pc.connectionState === "closed"
            ) {
                removePeerConnection(peerSocketId);
            }
        };

        return entry;
    };

    const initiateOfferToPeer = async (
        peerSocketId: string,
        peerMemberId: string
    ) => {
        const entry = ensurePeerConnection(peerSocketId, peerMemberId);
        if (!entry || entry.makingOffer) return;
        try {
            entry.makingOffer = true;
            const offer = await entry.pc.createOffer();
            await entry.pc.setLocalDescription(offer);
            sendEncryptedSignal(peerSocketId, {
                sdp: entry.pc.localDescription,
            });
        } catch {
            // Offer creation skipped
        } finally {
            entry.makingOffer = false;
        }
    };

    const startMeet = async () => {
        if (!browser || active) return;
        hapticSwitch();
        try {
            if (!roomKey) {
                roomKey = await createSecretKeyString();
            }
            try {
                replaceState(`/tools/meet#${roomCode}.${roomKey}`, {});
            } catch {
                window.location.hash = `${roomCode}.${roomKey}`;
            }

            const iceCreds = await acquireMeetIceServers();
            iceServersConfig = iceCreds.iceServers;

            localStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true,
            });
            if (localVideo) {
                localVideo.srcObject = localStream;
            }
            active = true;
            statusText = `in room ${roomCode} — waiting for peers (1/4)`;

            const meetRoom = `meet_${roomCode}`;
            ratchetSession = new GroupRatchetSession(
                roomKey,
                `peer-${randomShortCode(6).toLowerCase()}`
            );

            socket = io({
                path: "/socket.io",
                transports: ["websocket", "polling"],
            });

            socket.on("connect", () => {
                if (!ratchetSession) return;
                socket?.emit("join-room", {
                    room: meetRoom,
                    memberId: ratchetSession.memberId,
                });
                socket?.emit("group-announce", {
                    room: meetRoom,
                    announcement: ratchetSession.createJoinAnnouncement(),
                    replyRequested: true,
                });
            });

            socket.on("room-full", () => {
                cleanup();
                statusText = `room ${roomCode} is full (max 4 peers)`;
            });

            socket.on(
                "group-announce",
                (payload: {
                    fromSocketId?: string;
                    announcement: GroupJoinAnnouncement;
                    replyRequested?: boolean;
                }) => {
                    if (
                        !ratchetSession ||
                        !payload?.announcement ||
                        !payload.fromSocketId
                    ) {
                        return;
                    }
                    if (
                        payload.announcement.memberId ===
                        ratchetSession.memberId
                    ) {
                        return;
                    }
                    const valid = ratchetSession.verifyAndStorePeerAnnouncement(
                        payload.announcement
                    );
                    if (!valid) return;

                    memberSocketMap.set(
                        payload.announcement.memberId,
                        payload.fromSocketId
                    );

                    if (payload.replyRequested !== false) {
                        socket?.emit("group-announce", {
                            room: meetRoom,
                            toSocketId: payload.fromSocketId,
                            announcement:
                                ratchetSession.createJoinAnnouncement(),
                            replyRequested: false,
                        });
                    }

                    try {
                        const welcome =
                            ratchetSession.createSenderKeyWelcomeForPeer(
                                payload.announcement.memberId
                            );
                        socket?.emit("group-welcome", {
                            room: meetRoom,
                            toSocketId: payload.fromSocketId,
                            welcome,
                        });
                    } catch {
                        // Peer key invalid
                    }
                }
            );

            socket.on(
                "group-welcome",
                async (payload: {
                    fromSocketId?: string;
                    welcome: GroupSenderKeyWelcome;
                }) => {
                    if (
                        !ratchetSession ||
                        !payload?.welcome ||
                        !payload.fromSocketId
                    ) {
                        return;
                    }
                    if (
                        payload.welcome.toMemberId !== ratchetSession.memberId
                    ) {
                        return;
                    }
                    memberSocketMap.set(
                        payload.welcome.fromMemberId,
                        payload.fromSocketId
                    );
                    const ok = ratchetSession.acceptSenderKeyWelcome(
                        payload.welcome
                    );
                    if (!ok) return;

                    // Deterministic initiator in the 4-peer mesh avoids glare
                    if (
                        ratchetSession.memberId < payload.welcome.fromMemberId
                    ) {
                        await initiateOfferToPeer(
                            payload.fromSocketId,
                            payload.welcome.fromMemberId
                        );
                    } else {
                        ensurePeerConnection(
                            payload.fromSocketId,
                            payload.welcome.fromMemberId
                        );
                    }
                }
            );

            socket.on(
                "rtc-signal",
                async (payload: {
                    from?: string;
                    fromMemberId?: string;
                    packet?: GroupRatchetPacket;
                }) => {
                    if (
                        !ratchetSession ||
                        !payload?.packet ||
                        !payload.from
                    ) {
                        return;
                    }
                    try {
                        const plainJson = ratchetSession.decryptRatchetText(
                            payload.packet
                        );
                        const data = JSON.parse(plainJson) as {
                            sdp?: RTCSessionDescriptionInit;
                            ice?: RTCIceCandidateInit;
                        };
                        const peerMemberId =
                            payload.packet.senderId ||
                            payload.fromMemberId ||
                            "peer";
                        const entry = ensurePeerConnection(
                            payload.from,
                            peerMemberId
                        );
                        if (!entry) return;

                        if (data.sdp) {
                            await entry.pc.setRemoteDescription(
                                new RTCSessionDescription(data.sdp)
                            );
                            if (data.sdp.type === "offer") {
                                const answer = await entry.pc.createAnswer();
                                await entry.pc.setLocalDescription(answer);
                                sendEncryptedSignal(payload.from, {
                                    sdp: entry.pc.localDescription,
                                });
                            }
                        } else if (data.ice) {
                            await entry.pc.addIceCandidate(
                                new RTCIceCandidate(data.ice)
                            );
                        }
                    } catch {
                        // Drop unauthenticated or replayed signaling packet
                    }
                }
            );

            socket.on(
                "user-left",
                (payload: { id?: string; memberId?: string }) => {
                    if (payload?.id) {
                        removePeerConnection(payload.id);
                    }
                    if (!ratchetSession) return;
                    const departedMemberId = payload?.memberId;
                    if (departedMemberId) {
                        memberSocketMap.delete(departedMemberId);
                        const rotated =
                            ratchetSession.rotateSelfKeysForMembershipChange(
                                departedMemberId
                            );
                        socket?.emit("group-announce", {
                            room: meetRoom,
                            announcement: rotated.announcement,
                            replyRequested: false,
                        });
                        for (const welcome of rotated.welcomes) {
                            const targetSocket = memberSocketMap.get(
                                welcome.toMemberId
                            );
                            socket?.emit("group-welcome", {
                                room: meetRoom,
                                toSocketId: targetSocket,
                                welcome,
                            });
                        }
                    }
                }
            );
        } catch (err) {
            statusText =
                err instanceof Error
                    ? err.message
                    : "camera or microphone permission denied";
        }
    };

    const toggleMic = () => {
        if (!localStream) return;
        hapticSwitch();
        micMuted = !micMuted;
        for (const t of localStream.getAudioTracks()) {
            t.enabled = !micMuted;
        }
    };

    const toggleCam = () => {
        if (!localStream) return;
        hapticSwitch();
        camHidden = !camHidden;
        for (const t of localStream.getVideoTracks()) {
            t.enabled = !camHidden;
        }
    };

    const copyRoom = async () => {
        if (!browser) return;
        if (!roomKey) {
            roomKey = await createSecretKeyString();
        }
        const invite = `${window.location.origin}/tools/meet#${roomCode}.${roomKey}`;
        await navigator.clipboard?.writeText(invite);
        hapticConfirm();
    };

    onDestroy(() => {
        cleanup();
    });
</script>

<ToolPage
    id="meet"
    title={$t("tools.page.meet")}
    subtitle={$t("tools.meet.description")}
>
    <div class="meet-stack">
        <input
            class="room-input"
            bind:value={roomCode}
            placeholder="room code"
            disabled={active}
            maxlength="24"
        />

        <ButtonRow>
            <ActionButton id="copy-meet-code" click={copyRoom}>
                <IconCopy />
                <span>{$t("button.copy")} code</span>
            </ActionButton>
            {#if !active}
                <ActionButton id="start-meet" click={startMeet}>
                    <IconVideo />
                    <span>join room</span>
                </ActionButton>
            {:else}
                <ActionButton id="mute-mic" click={toggleMic}>
                    <IconMicrophone />
                    <span>{micMuted ? "unmute" : "mute"}</span>
                </ActionButton>
                <ActionButton id="toggle-cam" click={toggleCam}>
                    <IconVideo />
                    <span>{camHidden ? "show cam" : "hide cam"}</span>
                </ActionButton>
                <ActionButton id="stop-meet" click={cleanup}>
                    <IconPlayerStop />
                    <span>leave</span>
                </ActionButton>
            {/if}
        </ButtonRow>

        <div class="subtext status-text">{statusText}</div>

        <div class="video-grid">
            <video
                class="video-tile"
                bind:this={localVideo}
                autoplay
                muted
                playsinline
            ></video>
            {#each remoteTiles as tile (tile.peerSocketId)}
                <video
                    class="video-tile"
                    use:bindStreamAction={tile.stream}
                    autoplay
                    playsinline
                ></video>
            {/each}
        </div>
    </div>
</ToolPage>

<style>
    .meet-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
    }

    .room-input {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        background: var(--button);
        color: var(--secondary);
        box-shadow: var(--button-box-shadow);
        border: none;
        border-radius: var(--border-radius);
        padding: 10px 14px;
        font-size: 13px;
        font-weight: 500;
    }

    .room-input:focus {
        outline: 2px solid var(--secondary);
        outline-offset: -1px;
    }

    .status-text {
        padding: 0;
    }

    .video-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 140px), 1fr));
        gap: 8px;
        width: 100%;
        min-width: 0;
    }

    .video-tile {
        box-sizing: border-box;
        width: 100%;
        max-width: 100%;
        aspect-ratio: 16 / 9;
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        object-fit: cover;
        display: block;
    }
</style>
