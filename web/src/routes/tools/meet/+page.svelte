<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { browser } from "$app/environment";
    import { page } from "$app/state";
    import { io, type Socket } from "socket.io-client";
    import { t } from "$lib/i18n/translations";
    import { hapticSwitch, hapticConfirm } from "$lib/haptics";
    import { randomShortCode } from "@w8n/core";

    import SettingsCategory from "$components/settings/SettingsCategory.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";

    import IconVideo from "@tabler/icons-svelte/IconVideo.svelte";
    import IconMicrophone from "@tabler/icons-svelte/IconMicrophone.svelte";
    import IconCopy from "@tabler/icons-svelte/IconCopy.svelte";
    import IconPlayerStop from "@tabler/icons-svelte/IconPlayerStop.svelte";

    let roomCode = $state(randomShortCode(8));
    let active = $state(false);
    let micMuted = $state(false);
    let camHidden = $state(false);
    let statusText = $state("ready to start local camera & microphone");

    let localVideo: HTMLVideoElement | undefined = $state();
    let remoteVideo: HTMLVideoElement | undefined = $state();
    let localStream: MediaStream | null = null;
    let peer: RTCPeerConnection | null = null;
    let socket: Socket | null = null;

    onMount(() => {
        if (!browser) return;
        const hashCode = page.url.hash.replace(/^#/, "").trim();
        if (hashCode) {
            roomCode = hashCode.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || roomCode;
        }
    });

    const cleanup = () => {
        peer?.close();
        peer = null;
        socket?.disconnect();
        socket = null;
        if (localStream) {
            for (const track of localStream.getTracks()) {
                track.stop();
            }
            localStream = null;
        }
        active = false;
        statusText = "call ended";
    };

    const startMeet = async () => {
        if (!browser || active) return;
        hapticSwitch();
        try {
            localStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true,
            });
            if (localVideo) {
                localVideo.srcObject = localStream;
            }
            active = true;
            statusText = `in room ${roomCode} — waiting for peer`;

            peer = new RTCPeerConnection();
            for (const track of localStream.getTracks()) {
                peer.addTrack(track, localStream);
            }

            peer.ontrack = (ev) => {
                if (remoteVideo && ev.streams[0]) {
                    remoteVideo.srcObject = ev.streams[0];
                    statusText = `connected in room ${roomCode}`;
                }
            };

            socket = io({
                path: "/socket.io",
                transports: ["websocket", "polling"],
            });

            peer.onicecandidate = (ev) => {
                if (ev.candidate) {
                    socket?.emit("rtc-signal", {
                        room: `meet_${roomCode}`,
                        signal: JSON.stringify({ ice: ev.candidate }),
                    });
                }
            };

            socket.on("connect", () => {
                socket?.emit("join-room", `meet_${roomCode}`);
            });

            socket.on("user-joined", async () => {
                if (!peer) return;
                const offer = await peer.createOffer();
                await peer.setLocalDescription(offer);
                socket?.emit("rtc-signal", {
                    room: `meet_${roomCode}`,
                    signal: JSON.stringify({ sdp: peer.localDescription }),
                });
            });

            socket.on("rtc-signal", async (payload: { signal?: string }) => {
                if (!peer || !payload.signal) return;
                try {
                    const data = JSON.parse(payload.signal);
                    if (data.sdp) {
                        await peer.setRemoteDescription(
                            new RTCSessionDescription(data.sdp)
                        );
                        if (data.sdp.type === "offer") {
                            const answer = await peer.createAnswer();
                            await peer.setLocalDescription(answer);
                            socket?.emit("rtc-signal", {
                                room: `meet_${roomCode}`,
                                signal: JSON.stringify({
                                    sdp: peer.localDescription,
                                }),
                            });
                        }
                    } else if (data.ice) {
                        await peer.addIceCandidate(
                            new RTCIceCandidate(data.ice)
                        );
                    }
                } catch {
                    // ignore malformed signaling packets
                }
            });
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
        const invite = `${window.location.origin}/tools/meet#${roomCode}`;
        await navigator.clipboard?.writeText(invite);
        hapticConfirm();
    };

    onDestroy(() => {
        cleanup();
    });
</script>

<SettingsCategory sectionId="meet" title={$t("tools.page.meet")}>
    <div class="subtext">{$t("tools.meet.description")}</div>

    <div class="meet-stack">
        <div class="room-controls">
            <input
                class="room-input"
                bind:value={roomCode}
                placeholder="room code"
                disabled={active}
                maxlength="24"
            />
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
        </div>

        <div class="subtext">{statusText}</div>

        <div class="video-grid">
            <video
                class="video-tile"
                bind:this={localVideo}
                autoplay
                muted
                playsinline
            ></video>
            <video
                class="video-tile"
                bind:this={remoteVideo}
                autoplay
                playsinline
            ></video>
        </div>
    </div>
</SettingsCategory>

<style>
    .meet-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .room-controls {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
    }

    .room-input {
        background: var(--button);
        color: var(--secondary);
        box-shadow: var(--button-box-shadow);
        border: none;
        border-radius: var(--border-radius);
        padding: 10px 14px;
        font-family: var(--font-mono);
        font-size: 13px;
        width: 140px;
    }

    .video-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 8px;
    }

    .video-tile {
        width: 100%;
        aspect-ratio: 16 / 9;
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        object-fit: cover;
    }
</style>
