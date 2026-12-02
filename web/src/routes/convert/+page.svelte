<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";
    import { createRemuxPipeline } from "$lib/task-manager/queue";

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

    const handleFiles = () => {
        if (!files) return;

        for (let i = 0; i < files.length; i++) {
            const file = files.item(i);
            if (file) {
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
        gap: calc(var(--padding) * 3);
        margin: auto;
    }

    .explainer {
        display: flex;
        flex-direction: column;
        gap: calc(var(--padding) * 1.5);
    }
</style>
