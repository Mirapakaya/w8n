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

    import IconDeviceDesktop from "@tabler/icons-svelte/IconDeviceDesktop.svelte";
    import IconPlayerStop from "@tabler/icons-svelte/IconPlayerStop.svelte";
    import IconDownload from "@tabler/icons-svelte/IconDownload.svelte";
    import IconShare2 from "@tabler/icons-svelte/IconShare2.svelte";

    let recording = $state(false);
    let seconds = $state(0);
    let videoUrl = $state("");
    let recordedBlob: Blob | null = $state(null);
    let statusText = $state("ready to capture screen or window");

    let recorder: MediaRecorder | null = null;
    let chunks: BlobPart[] = [];
    let timerId: ReturnType<typeof setInterval> | null = null;

    const startCapture = async () => {
        if (!browser || recording) return;
        hapticSwitch();
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true,
            });
            chunks = [];
            recorder = new MediaRecorder(stream);
            recorder.ondataavailable = (ev) => {
                if (ev.data.size > 0) chunks.push(ev.data);
            };
            recorder.onstop = () => {
                for (const track of stream.getTracks()) track.stop();
                recordedBlob = new Blob(chunks, { type: "video/webm" });
                if (videoUrl) URL.revokeObjectURL(videoUrl);
                videoUrl = URL.createObjectURL(recordedBlob);
                statusText = `captured ${seconds}s screen clip`;
                recording = false;
                if (timerId) {
                    clearInterval(timerId);
                    timerId = null;
                }
            };
            seconds = 0;
            recorder.start();
            recording = true;
            statusText = "recording screen...";
            timerId = setInterval(() => {
                seconds += 1;
            }, 1000);
        } catch (err) {
            statusText =
                err instanceof Error ? err.message : "screen capture cancelled";
        }
    };

    const stopCapture = () => {
        if (!recording) return;
        hapticSwitch();
        recorder?.stop();
    };

    const saveLocal = () => {
        if (!recordedBlob) return;
        const file = new File([recordedBlob], "w8n-screen-clip.webm", {
            type: "video/webm",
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
                fileName: "w8n-screen-clip.webm",
                mimeType: "video/webm",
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
                id: `screen-${res.code}`,
                type: "saving",
                url,
                bodyText: `screen clip (${res.code})`,
            });
        } catch (err) {
            statusText =
                err instanceof Error ? err.message : "upload failed";
        }
    };

    onDestroy(() => {
        if (timerId) clearInterval(timerId);
        if (videoUrl) URL.revokeObjectURL(videoUrl);
    });
</script>

<ToolPage
    id="screen"
    title={$t("tools.page.screen")}
    subtitle={$t("tools.screen.description")}
>
    <div class="screen-stack">
        <ButtonRow>
            {#if !recording}
                <ActionButton id="start-screen" click={startCapture}>
                    <IconDeviceDesktop />
                    <span>record screen</span>
                </ActionButton>
            {:else}
                <ActionButton id="stop-screen" click={stopCapture}>
                    <IconPlayerStop />
                    <span>stop ({seconds}s)</span>
                </ActionButton>
            {/if}

            {#if recordedBlob}
                <ActionButton id="download-screen" click={saveLocal}>
                    <IconDownload />
                    <span>{$t("button.download")}</span>
                </ActionButton>
                <ActionButton id="share-screen" click={shareEncrypted}>
                    <IconShare2 />
                    <span>{$t("button.share")}</span>
                </ActionButton>
            {/if}
        </ButtonRow>

        <div class="subtext status-text">{statusText}</div>

        {#if videoUrl}
            <!-- svelte-ignore a11y_media_has_caption -->
            <video class="screen-preview" controls src={videoUrl}></video>
        {/if}
    </div>
</ToolPage>

<style>
    .screen-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
    }

    .status-text {
        padding: 0;
    }

    .screen-preview {
        box-sizing: border-box;
        width: 100%;
        max-width: 100%;
        aspect-ratio: 16 / 9;
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        display: block;
    }
</style>
