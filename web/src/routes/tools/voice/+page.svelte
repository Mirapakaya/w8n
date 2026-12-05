<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { onDestroy } from "svelte";
    import { browser } from "$app/environment";
    import { t } from "$lib/i18n/translations";
    import { openFile } from "$lib/download";
    import { hapticSwitch, hapticConfirm } from "$lib/haptics";
    import { createDialog } from "$lib/state/dialogs";
    import { createSecretKeyString, encryptStreamInWorker } from "@w8n/core";
    import { uploadEncryptedShareFiles } from "$lib/api";

    import ToolPage from "$components/tools/ToolPage.svelte";
    import ButtonRow from "$components/buttons/ButtonRow.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";

    import IconMicrophone from "@tabler/icons-svelte/IconMicrophone.svelte";
    import IconPlayerStop from "@tabler/icons-svelte/IconPlayerStop.svelte";
    import IconDownload from "@tabler/icons-svelte/IconDownload.svelte";
    import IconShare2 from "@tabler/icons-svelte/IconShare2.svelte";

    let recording = $state(false);
    let seconds = $state(0);
    let audioUrl = $state("");
    let recordedBlob: Blob | null = $state(null);
    let statusText = $state("ready to record from microphone");

    let recorder: MediaRecorder | null = null;
    let chunks: BlobPart[] = [];
    let timerId: ReturnType<typeof setInterval> | null = null;

    const startRecording = async () => {
        if (!browser || recording) return;
        hapticSwitch();
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });
            chunks = [];
            recorder = new MediaRecorder(stream);
            recorder.ondataavailable = (ev) => {
                if (ev.data.size > 0) chunks.push(ev.data);
            };
            recorder.onstop = () => {
                for (const track of stream.getTracks()) track.stop();
                recordedBlob = new Blob(chunks, { type: "audio/webm" });
                if (audioUrl) URL.revokeObjectURL(audioUrl);
                audioUrl = URL.createObjectURL(recordedBlob);
                statusText = `recorded ${seconds}s voice memo`;
            };
            seconds = 0;
            recorder.start();
            recording = true;
            statusText = "recording...";
            timerId = setInterval(() => {
                seconds += 1;
            }, 1000);
        } catch (err) {
            statusText =
                err instanceof Error
                    ? err.message
                    : "microphone permission denied";
        }
    };

    const stopRecording = () => {
        if (!recording) return;
        hapticSwitch();
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
        recorder?.stop();
        recording = false;
    };

    const saveLocal = () => {
        if (!recordedBlob) return;
        const file = new File([recordedBlob], "w8n-voice-memo.webm", {
            type: "audio/webm",
        });
        openFile(file);
        hapticConfirm();
    };

    const shareEncrypted = async () => {
        if (!recordedBlob || !browser) return;
        statusText = "encrypting and uploading...";
        try {
            const secretKey = await createSecretKeyString();
            const raw = new Uint8Array(await recordedBlob.arrayBuffer());
            const enc = await encryptStreamInWorker(raw, secretKey, {
                fileName: "w8n-voice-memo.webm",
                mimeType: "audio/webm",
                size: raw.byteLength,
            });
            const blob = new Blob(
                [enc.ciphertextBytes as unknown as BlobPart],
                {
                    type: "application/octet-stream",
                }
            );
            const res = await uploadEncryptedShareFiles({
                files: [{ blob }],
                encrypted: true,
                iv: enc.iv,
            });
            const url = `${window.location.origin}/#share=${res.code}.${secretKey}`;
            statusText = `uploaded (${res.code})`;
            createDialog({
                id: `voice-${res.code}`,
                type: "saving",
                url,
                bodyText: `voice memo (${res.code})`,
            });
        } catch (err) {
            statusText =
                err instanceof Error ? err.message : "upload failed";
        }
    };

    onDestroy(() => {
        if (timerId) clearInterval(timerId);
        if (audioUrl) URL.revokeObjectURL(audioUrl);
    });
</script>

<ToolPage
    id="voice"
    title={$t("tools.page.voice")}
    subtitle={$t("tools.voice.description")}
>
    <div class="voice-stack">
        <ButtonRow>
            {#if !recording}
                <ActionButton id="start-voice" click={startRecording}>
                    <IconMicrophone />
                    <span>record</span>
                </ActionButton>
            {:else}
                <ActionButton id="stop-voice" click={stopRecording}>
                    <IconPlayerStop />
                    <span>stop ({seconds}s)</span>
                </ActionButton>
            {/if}

            {#if recordedBlob}
                <ActionButton id="download-voice" click={saveLocal}>
                    <IconDownload />
                    <span>{$t("button.download")}</span>
                </ActionButton>
                <ActionButton id="share-voice" click={shareEncrypted}>
                    <IconShare2 />
                    <span>{$t("button.share")}</span>
                </ActionButton>
            {/if}
        </ButtonRow>

        <div class="subtext status-text">{statusText}</div>

        {#if audioUrl}
            <audio class="audio-player" controls src={audioUrl}></audio>
        {/if}
    </div>
</ToolPage>

<style>
    .voice-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
    }

    .status-text {
        padding: 0;
    }

    .audio-player {
        width: 100%;
        max-width: 100%;
        border-radius: var(--border-radius);
    }
</style>
