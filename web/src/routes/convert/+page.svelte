<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";
    import { uuid } from "$lib/util";
    import { hapticSwitch } from "$lib/haptics";
    import { createRemuxPipeline } from "$lib/task-manager/queue";
    import {
        addItem,
        itemRunning,
        itemDone,
        itemError,
    } from "$lib/state/task-manager/queue";
    import { openQueuePopover } from "$lib/state/queue-visibility";

    import Switcher from "$components/buttons/Switcher.svelte";
    import FileReceiver from "$components/misc/FileReceiver.svelte";
    import DropReceiver from "$components/misc/DropReceiver.svelte";
    import BulletExplain from "$components/misc/BulletExplain.svelte";

    import IconRepeat from "@tabler/icons-svelte/IconRepeat.svelte";
    import IconDeviceLaptop from "@tabler/icons-svelte/IconDeviceLaptop.svelte";
    import IconHelpCircle from "@tabler/icons-svelte/IconHelpCircle.svelte";

    const validExtensions = [
        "mp4",
        "mkv",
        "webm",
        "mov",
        "avi",
        "flv",
        "mp3",
        "ogg",
        "wav",
        "opus",
        "flac",
        "m4a",
        "png",
        "jpg",
        "jpeg",
        "webp",
    ];

    const validTypes = [
        "video/mp4",
        "video/x-matroska",
        "video/webm",
        "video/quicktime",
        "video/x-msvideo",
        "video/x-flv",
        "audio/mpeg",
        "audio/ogg",
        "audio/wav",
        "audio/opus",
        "audio/flac",
        "audio/mp4",
        "image/png",
        "image/jpeg",
        "image/webp",
        ...validExtensions.map((x) => "." + x),
    ];

    let files: FileList | undefined = $state();
    let draggedOver = $state(false);
    let imageTarget: "webp" | "png" | "jpeg" = $state("webp");

    const convertImageLocally = async (file: File) => {
        const id = uuid();
        const workerId = uuid();
        const ext = imageTarget === "jpeg" ? "jpg" : imageTarget;
        const mime = `image/${imageTarget}`;
        const baseName = file.name.replace(/\.[^.]+$/, "");
        const outName = `${baseName}.${ext}`;

        addItem({
            id,
            state: "waiting",
            pipeline: [],
            filename: outName,
            mimeType: mime,
            mediaType: "image",
        });
        openQueuePopover();
        itemRunning(id);

        try {
            const bitmap = await createImageBitmap(file);
            const canvas = document.createElement("canvas");
            canvas.width = bitmap.width;
            canvas.height = bitmap.height;
            const ctx = canvas.getContext("2d");
            if (!ctx) {
                throw new Error("canvas 2d context unavailable");
            }
            ctx.drawImage(bitmap, 0, 0);
            const blob = await new Promise<Blob | null>((resolve) =>
                canvas.toBlob(resolve, mime, 0.92)
            );
            if (!blob) {
                throw new Error("image encode failed");
            }
            const resultFile = new File([blob], outName, { type: mime });
            itemDone(id, resultFile);
        } catch {
            itemError(id, workerId, "error.remux");
        }
    };

    const handleFiles = () => {
        if (!files) return;

        for (let i = 0; i < files.length; i++) {
            const file = files.item(i);
            if (!file) continue;

            if (file.type.startsWith("image/")) {
                convertImageLocally(file);
            } else {
                createRemuxPipeline(file);
            }
        }
    };
</script>

<svelte:head>
    <title>{$t("tabs.convert")} ~ {$t("general.w8n")}</title>
    <meta
        property="og:title"
        content="{$t('tabs.convert')} ~ {$t('general.w8n')}"
    />
</svelte:head>

<DropReceiver
    id="convert-page-container"
    bind:files
    bind:draggedOver
    onDrop={handleFiles}
>
    <main id="convert-main-content" tabindex="-1" data-first-focus>
        <FileReceiver
            bind:files
            bind:draggedOver
            acceptTypes={validTypes}
            acceptExtensions={validExtensions}
            onImport={handleFiles}
        />

        <div class="format-bar">
            <span class="subtext">image output format:</span>
            <Switcher>
                <button
                    class="button"
                    class:active={imageTarget === "webp"}
                    onclick={() => {
                        hapticSwitch();
                        imageTarget = "webp";
                    }}
                >
                    webp
                </button>
                <button
                    class="button"
                    class:active={imageTarget === "png"}
                    onclick={() => {
                        hapticSwitch();
                        imageTarget = "png";
                    }}
                >
                    png
                </button>
                <button
                    class="button"
                    class:active={imageTarget === "jpeg"}
                    onclick={() => {
                        hapticSwitch();
                        imageTarget = "jpeg";
                    }}
                >
                    jpg
                </button>
            </Switcher>
        </div>

        <div class="explainer">
            <BulletExplain
                title={$t("remux.bullet.purpose.title")}
                description={$t("remux.bullet.purpose.description")}
                icon={IconHelpCircle}
            />

            <BulletExplain
                title={$t("remux.bullet.explainer.title")}
                description={$t("remux.bullet.explainer.description")}
                icon={IconRepeat}
            />

            <BulletExplain
                title={$t("remux.bullet.privacy.title")}
                description={$t("remux.bullet.privacy.description")}
                icon={IconDeviceLaptop}
            />
        </div>
    </main>
</DropReceiver>

<style>
    :global(#convert-page-container) {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;
        padding: calc(var(--padding) * 2);
    }

    #convert-main-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        max-width: 550px;
        width: 100%;
        gap: calc(var(--padding) * 2.5);
        margin: auto;
    }

    .format-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        gap: 10px;
        flex-wrap: wrap;
    }

    .explainer {
        display: flex;
        flex-direction: column;
        gap: calc(var(--padding) * 1.5);
    }
</style>
