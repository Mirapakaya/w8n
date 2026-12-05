<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { onMount } from "svelte";
    import { browser } from "$app/environment";
    import { t } from "$lib/i18n/translations";
    import { uuid } from "$lib/util";
    import { hapticSwitch, hapticConfirm } from "$lib/haptics";
    import { openFile } from "$lib/download";
    import settings from "$lib/state/settings";
    import { createDialog } from "$lib/state/dialogs";

    import {
        MAX_CONVERTER_FILE_BYTES,
        detectConverterInput,
        createSecretKeyString,
        encryptStreamInWorker,
        type DetectedFileKind,
        type ConvertedOutput,
        type ArchiveEntryInfo,
    } from "@w8n/core";
    import { uploadEncryptedShareFiles, expiryToHours } from "$lib/api";
    import {
        detectBrowserCapabilities,
        executeConverterJob,
        inspectArchiveInWorker,
        extractSingleArchiveEntryInWorker,
        bundleOutputsAsZipInWorker,
        mergePdfFilesInWorker,
        mergeImagesToPdfInWorker,
        type BrowserConverterCapabilities,
    } from "$lib/task-manager/runners/converter";

    import ToolPage from "$components/tools/ToolPage.svelte";
    import Switcher from "$components/buttons/Switcher.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";
    import ButtonRow from "$components/buttons/ButtonRow.svelte";
    import Toggle from "$components/misc/Toggle.svelte";
    import FileReceiver from "$components/misc/FileReceiver.svelte";
    import DropReceiver from "$components/misc/DropReceiver.svelte";
    import BulletExplain from "$components/misc/BulletExplain.svelte";

    import IconRepeat from "@tabler/icons-svelte/IconRepeat.svelte";
    import IconDeviceLaptop from "@tabler/icons-svelte/IconDeviceLaptop.svelte";
    import IconHelpCircle from "@tabler/icons-svelte/IconHelpCircle.svelte";

    const validExtensions = [
        "png",
        "jpg",
        "jpeg",
        "webp",
        "avif",
        "gif",
        "bmp",
        "svg",
        "ico",
        "heic",
        "heif",
        "tiff",
        "tif",
        "mp4",
        "webm",
        "mkv",
        "mov",
        "avi",
        "mp3",
        "wav",
        "ogg",
        "opus",
        "flac",
        "m4a",
        "aac",
        "pdf",
        "md",
        "markdown",
        "html",
        "htm",
        "txt",
        "docx",
        "json",
        "yaml",
        "yml",
        "toml",
        "csv",
        "tsv",
        "xml",
        "zip",
        "tar",
        "tgz",
        "gz",
        "srt",
        "vtt",
        "ass",
        "ssa",
    ];

    const validTypes = [
        "image/png",
        "image/jpeg",
        "image/webp",
        "image/avif",
        "image/gif",
        "image/bmp",
        "image/svg+xml",
        "image/x-icon",
        "image/heic",
        "image/heif",
        "image/tiff",
        "video/mp4",
        "video/webm",
        "video/x-matroska",
        "video/quicktime",
        "video/x-msvideo",
        "audio/mpeg",
        "audio/wav",
        "audio/ogg",
        "audio/opus",
        "audio/flac",
        "audio/mp4",
        "audio/aac",
        "application/pdf",
        "text/markdown",
        "text/html",
        "text/plain",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/json",
        "application/yaml",
        "application/toml",
        "text/csv",
        "text/tab-separated-values",
        "application/xml",
        "text/xml",
        "application/zip",
        "application/x-tar",
        "application/gzip",
        "text/vtt",
        ...validExtensions.map((x) => "." + x),
    ];

    interface ConvertRow {
        id: string;
        file: File;
        detected: DetectedFileKind;
        availableTargets: string[];
        targetFormat: string;
        status: "ready" | "running" | "done" | "cancelled" | "error";
        progress: number;
        errorMessage?: string;
        output?: ConvertedOutput;
        archiveEntries?: ArchiveEntryInfo[];
        cancelFn?: () => void;
        sharing?: boolean;
        // Per-row options
        quality: number;
        maxDimension: number;
        audioBitrateKbps: number;
        audioSampleRate: number;
        videoResolution: "original" | "1080p" | "720p" | "480p";
        muteAudio: boolean;
        trimStartSec: number;
        trimEndSec: number;
        subtitleOffsetMs: number;
        pdfRotateDegrees: 0 | 90 | 180 | 270;
        pdfPageRange: string;
    }

    let files: FileList | undefined = $state();
    let draggedOver = $state(false);
    let stripMetadata = $state(true);
    let rows: ConvertRow[] = $state([]);
    let capabilities: BrowserConverterCapabilities = $state({
        offscreenCanvas: true,
        webCodecsVideo: true,
        webCodecsAudio: true,
        imageDecoder: true,
        avifEncode: false,
        webpEncode: true,
        heicDecode: false,
        libavWorker: true,
    });

    let quickTextInput = $state("");
    let quickTextFormat:
        | "txt"
        | "md"
        | "html"
        | "json"
        | "yaml"
        | "toml"
        | "csv"
        | "xml"
        | "srt"
        | "vtt" = $state("json");
    let batchBusy = $state(false);

    onMount(async () => {
        capabilities = await detectBrowserCapabilities();
    });

    const formatBytes = (bytes: number): string => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    const filterSupportedTargets = (
        detected: DetectedFileKind
    ): { targets: string[]; warning?: string } => {
        let targets = [...detected.validTargets];
        let warning: string | undefined;

        if (!capabilities.avifEncode && targets.includes("avif")) {
            targets = targets.filter((t) => t !== "avif");
        }
        if (
            (detected.extension === "heic" || detected.extension === "heif") &&
            !capabilities.heicDecode
        ) {
            warning =
                "this browser lacks native heic decoder support; hash targets remain available";
        }

        // Remove self-format for data/subtitle/document unless it is pdf/image metadata strip or archive
        if (
            detected.category === "data" ||
            detected.category === "subtitle" ||
            detected.category === "document"
        ) {
            targets = targets.filter((t) => t !== detected.extension);
        }

        return { targets, warning };
    };

    const addFileToRows = async (file: File) => {
        const id = uuid();
        const sliceBuf =
            file.size > 0
                ? new Uint8Array(await file.slice(0, 16).arrayBuffer())
                : new Uint8Array(0);
        const detected = detectConverterInput(file.name, file.type, sliceBuf);
        const { targets, warning } = filterSupportedTargets(detected);
        const defaultTarget =
            targets.find((t) => t !== detected.extension) ||
            targets[0] ||
            "sha256";

        if (file.size > MAX_CONVERTER_FILE_BYTES) {
            rows = [
                ...rows,
                {
                    id,
                    file,
                    detected,
                    availableTargets: targets,
                    targetFormat: defaultTarget,
                    status: "error",
                    progress: 0,
                    errorMessage:
                        "refused: file exceeds 500 mb local memory limit",
                    quality: 90,
                    maxDimension: 0,
                    audioBitrateKbps: 192,
                    audioSampleRate: 44100,
                    videoResolution: "original",
                    muteAudio: false,
                    trimStartSec: 0,
                    trimEndSec: 0,
                    subtitleOffsetMs: 0,
                    pdfRotateDegrees: 0,
                    pdfPageRange: "",
                },
            ];
            return;
        }

        const newRow: ConvertRow = {
            id,
            file,
            detected,
            availableTargets: targets,
            targetFormat: defaultTarget,
            status: "ready",
            progress: 0,
            errorMessage: warning,
            quality: 90,
            maxDimension: 0,
            audioBitrateKbps: 192,
            audioSampleRate: 44100,
            videoResolution: "original",
            muteAudio: false,
            trimStartSec: 0,
            trimEndSec: 0,
            subtitleOffsetMs: 0,
            pdfRotateDegrees: 0,
            pdfPageRange: "",
        };

        rows = [...rows, newRow];

        if (detected.category === "archive") {
            try {
                const entries = await inspectArchiveInWorker(file);
                rows = rows.map((r) =>
                    r.id === id ? { ...r, archiveEntries: entries } : r
                );
            } catch {
                // Keep row ready even if preview inspection fails
            }
        }
    };

    const handleFiles = async () => {
        if (!files) return;
        const incoming = Array.from(files);
        for (const f of incoming) {
            await addFileToRows(f);
        }
    };

    const handleAddQuickText = async () => {
        const text = quickTextInput.trim();
        if (!text) return;
        hapticConfirm();
        const ext = quickTextFormat;
        const mime =
            ext === "json"
                ? "application/json"
                : ext === "html"
                  ? "text/html"
                  : ext === "md"
                    ? "text/markdown"
                    : ext === "csv"
                      ? "text/csv"
                      : ext === "xml"
                        ? "application/xml"
                        : "text/plain";
        const file = new File([text], `snippet-${rows.length + 1}.${ext}`, {
            type: mime,
        });
        quickTextInput = "";
        await addFileToRows(file);
    };

    const updateRow = (id: string, patch: Partial<ConvertRow>) => {
        rows = rows.map((r) => (r.id === id ? { ...r, ...patch } : r));
    };

    const runSingleRow = async (rowId: string) => {
        const current = rows.find((r) => r.id === rowId);
        if (!current) return;
        if (current.file.size > MAX_CONVERTER_FILE_BYTES) {
            updateRow(rowId, {
                status: "error",
                errorMessage: "refused: file exceeds 500 mb local memory limit",
            });
            return;
        }

        updateRow(rowId, {
            status: "running",
            progress: 5,
            errorMessage: undefined,
            output: undefined,
        });

        try {
            const output = await executeConverterJob(
                current.file,
                {
                    targetFormat: current.targetFormat,
                    stripMetadata,
                    quality: current.quality,
                    maxDimension:
                        current.maxDimension > 0
                            ? current.maxDimension
                            : undefined,
                    audioBitrateKbps: current.audioBitrateKbps,
                    audioSampleRate: current.audioSampleRate,
                    videoResolution: current.videoResolution,
                    muteAudio: current.muteAudio,
                    trimStartSec:
                        current.trimStartSec > 0
                            ? current.trimStartSec
                            : undefined,
                    trimEndSec:
                        current.trimEndSec > 0 ? current.trimEndSec : undefined,
                    subtitleOffsetMs: current.subtitleOffsetMs,
                    pdfRotateDegrees: current.pdfRotateDegrees,
                    pdfPageRange: current.pdfPageRange,
                },
                (pct) => {
                    updateRow(rowId, { progress: pct });
                },
                (cancelFn) => {
                    updateRow(rowId, { cancelFn });
                }
            );

            updateRow(rowId, {
                status: "done",
                progress: 100,
                output,
                archiveEntries: output.archiveEntries ?? current.archiveEntries,
                cancelFn: undefined,
            });
        } catch (err) {
            const msg =
                err instanceof Error ? err.message : "conversion failed";
            if (msg === "cancelled") {
                updateRow(rowId, {
                    status: "cancelled",
                    progress: 0,
                    cancelFn: undefined,
                });
            } else {
                updateRow(rowId, {
                    status: "error",
                    progress: 0,
                    errorMessage: msg,
                    cancelFn: undefined,
                });
            }
        }
    };

    const cancelRow = (rowId: string) => {
        const current = rows.find((r) => r.id === rowId);
        if (current?.cancelFn) {
            current.cancelFn();
        }
        updateRow(rowId, {
            status: "cancelled",
            progress: 0,
            cancelFn: undefined,
        });
    };

    const removeRow = (rowId: string) => {
        cancelRow(rowId);
        rows = rows.filter((r) => r.id !== rowId);
    };

    const convertAllRows = async () => {
        hapticConfirm();
        batchBusy = true;
        try {
            for (const row of rows) {
                if (row.status === "running") continue;
                await runSingleRow(row.id);
            }
        } finally {
            batchBusy = false;
        }
    };

    const downloadOutput = (output: ConvertedOutput) => {
        hapticConfirm();
        const file = new File(
            [output.bytes as unknown as BlobPart],
            output.filename,
            { type: output.mimeType }
        );
        openFile(file);
    };

    const downloadAllAsZip = async () => {
        const completed = rows.filter((r) => r.status === "done" && r.output);
        if (completed.length === 0) return;
        hapticConfirm();
        batchBusy = true;
        try {
            const entries = completed.map((r, idx) => ({
                path: r.output!.filename || `file-${idx + 1}.bin`,
                data: r.output!.bytes,
            }));
            const zipOut = await bundleOutputsAsZipInWorker(entries);
            downloadOutput(zipOut);
        } finally {
            batchBusy = false;
        }
    };

    const extractSingleArchiveFile = async (
        row: ConvertRow,
        entryPath: string
    ) => {
        hapticConfirm();
        const extracted = await extractSingleArchiveEntryInWorker(
            row.file,
            entryPath
        );
        downloadOutput(extracted);
    };

    const handleMergePdfs = async () => {
        const pdfRows = rows.filter((r) => r.detected.category === "pdf");
        if (pdfRows.length < 2) return;
        hapticConfirm();
        batchBusy = true;
        try {
            const merged = await mergePdfFilesInWorker(
                pdfRows.map((r) => r.file),
                stripMetadata
            );
            downloadOutput(merged);
        } finally {
            batchBusy = false;
        }
    };

    const handleMergeImagesToPdf = async () => {
        const imgRows = rows.filter((r) => r.detected.category === "image");
        if (imgRows.length < 1) return;
        hapticConfirm();
        batchBusy = true;
        try {
            const merged = await mergeImagesToPdfInWorker(
                imgRows.map((r) => r.file),
                stripMetadata,
                0
            );
            downloadOutput(merged);
        } finally {
            batchBusy = false;
        }
    };

    const sendOutputToShare = async (rowId: string) => {
        const current = rows.find((r) => r.id === rowId);
        if (!current?.output) return;
        hapticConfirm();
        updateRow(rowId, { sharing: true });

        try {
            const secretKey = await createSecretKeyString();
            const enc = await encryptStreamInWorker(
                current.output.bytes,
                secretKey,
                {
                    fileName: current.output.filename,
                    mimeType: current.output.mimeType,
                    size: current.output.bytes.byteLength,
                }
            );
            const cipherBlob = new Blob(
                [enc.ciphertextBytes as unknown as BlobPart],
                { type: "application/octet-stream" }
            );
            const res = await uploadEncryptedShareFiles({
                files: [{ blob: cipherBlob }],
                encrypted: true,
                iv: enc.iv,
                ttlHours: expiryToHours($settings.save.defaultExpiry),
                burnAfterRead: $settings.save.burnAfterReading,
            });
            const origin = browser ? window.location.origin : "https://w8n.pw";
            const shareUrl = `${origin}/#share=${res.code}.${secretKey}`;

            createDialog({
                id: `convert-share-${res.code}`,
                type: "saving",
                url: shareUrl,
                bodyText: `${current.output.filename} (${res.code})`,
            });
        } catch (err) {
            createDialog({
                id: "convert-share-error",
                type: "small",
                mascot: "error",
                bodyText:
                    err instanceof Error ? err.message : $t("error.general"),
                buttons: [
                    {
                        text: $t("button.gotit"),
                        main: true,
                        action: () => {},
                    },
                ],
            });
        } finally {
            updateRow(rowId, { sharing: false });
        }
    };

    let doneCount = $derived(
        rows.filter((r) => r.status === "done" && r.output).length
    );
    let pdfCount = $derived(
        rows.filter((r) => r.detected.category === "pdf").length
    );
    let imageCount = $derived(
        rows.filter((r) => r.detected.category === "image").length
    );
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
    <ToolPage id="convert">
        <FileReceiver
            bind:files
            bind:draggedOver
            acceptTypes={validTypes}
            acceptExtensions={validExtensions}
            onImport={handleFiles}
        />

        <div class="converter-toolbar">
            <div class="meta-toggle-row">
                <div class="meta-toggle-copy">
                    <span class="meta-title">strip metadata by default</span>
                    <span class="subtext">
                        removes exif, gps coordinates, author tags, and document properties
                    </span>
                </div>
                <ActionButton
                    id="toggle-strip-metadata"
                    active={stripMetadata}
                    ariaPressed={stripMetadata}
                    click={() => {
                        hapticSwitch();
                        stripMetadata = !stripMetadata;
                    }}
                >
                    <Toggle enabled={stripMetadata} />
                    <span>{stripMetadata ? "on" : "off"}</span>
                </ActionButton>
            </div>

            <div class="capability-bar subtext" data-testid="capability-status">
                <span>
                    workers: {capabilities.libavWorker ? "ready" : "unavailable"}
                </span>
                <span>
                    webp: {capabilities.webpEncode ? "ready" : "unavailable"}
                </span>
                <span>
                    avif: {capabilities.avifEncode ? "ready" : "unavailable in this browser"}
                </span>
                <span>
                    memory guard: 500 mb max
                </span>
            </div>
        </div>

        <div class="quick-paste-card">
            <div class="quick-paste-header">
                <span class="subtext">or paste text / data / subtitles / markdown:</span>
                <label class="select-label">
                    <select
                        class="w8n-select"
                        bind:value={quickTextFormat}
                        aria-label="snippet format"
                    >
                        <option value="json">json</option>
                        <option value="yaml">yaml</option>
                        <option value="toml">toml</option>
                        <option value="csv">csv</option>
                        <option value="xml">xml</option>
                        <option value="md">markdown</option>
                        <option value="html">html</option>
                        <option value="txt">plain text</option>
                        <option value="srt">srt subtitles</option>
                        <option value="vtt">vtt subtitles</option>
                    </select>
                </label>
            </div>
            <textarea
                id="convert-quick-textarea"
                class="w8n-textarea"
                rows="3"
                placeholder="paste json, yaml, toml, csv, xml, markdown, html, srt/vtt, or text to hash..."
                bind:value={quickTextInput}
            ></textarea>
            <ButtonRow>
                <ActionButton
                    id="convert-add-snippet"
                    disabled={!quickTextInput.trim()}
                    click={handleAddQuickText}
                >
                    <span>add snippet to queue</span>
                </ActionButton>
            </ButtonRow>
        </div>

        {#if rows.length > 0}
            <div class="batch-bar">
                <ButtonRow>
                    <ActionButton
                        id="convert-all-btn"
                        active={true}
                        disabled={batchBusy}
                        click={convertAllRows}
                    >
                        <span>convert all ({rows.length})</span>
                    </ActionButton>
                    {#if doneCount > 0}
                        <ActionButton
                            id="download-all-zip-btn"
                            disabled={batchBusy}
                            click={downloadAllAsZip}
                        >
                            <span>download all as zip ({doneCount})</span>
                        </ActionButton>
                    {/if}
                    {#if pdfCount >= 2}
                        <ActionButton
                            id="merge-pdfs-btn"
                            disabled={batchBusy}
                            click={handleMergePdfs}
                        >
                            <span>merge pdfs ({pdfCount})</span>
                        </ActionButton>
                    {/if}
                    {#if imageCount >= 2}
                        <ActionButton
                            id="merge-images-pdf-btn"
                            disabled={batchBusy}
                            click={handleMergeImagesToPdf}
                        >
                            <span>combine images to pdf ({imageCount})</span>
                        </ActionButton>
                    {/if}
                    <ActionButton
                        id="clear-convert-queue-btn"
                        disabled={batchBusy}
                        click={() => {
                            rows.forEach((r) => r.cancelFn?.());
                            rows = [];
                        }}
                    >
                        <span>clear list</span>
                    </ActionButton>
                </ButtonRow>
            </div>

            <div class="convert-rows-list" data-testid="convert-rows">
                {#each rows as row (row.id)}
                    <div class="convert-row-card" data-row-id={row.id}>
                        <div class="row-top">
                            <div class="row-file-meta">
                                <span class="row-filename">{row.file.name}</span>
                                <span class="subtext row-submeta">
                                    {formatBytes(row.file.size)} · {row.detected.label}
                                </span>
                            </div>
                            <span
                                class="row-status-badge"
                                class:done={row.status === "done"}
                                class:error={row.status === "error"}
                                class:running={row.status === "running"}
                            >
                                {#if row.status === "running"}
                                    converting {row.progress}%
                                {:else}
                                    {row.status}
                                {/if}
                            </span>
                        </div>

                        {#if row.availableTargets.length > 0}
                            <div class="row-target-section">
                                <span class="subtext">target format:</span>
                                <Switcher>
                                    {#each row.availableTargets.slice(0, 6) as fmt}
                                        <ActionButton
                                            id="target-{row.id}-{fmt}"
                                            active={row.targetFormat === fmt}
                                            click={() => {
                                                hapticSwitch();
                                                updateRow(row.id, {
                                                    targetFormat: fmt,
                                                });
                                            }}
                                        >
                                            <span>{fmt}</span>
                                        </ActionButton>
                                    {/each}
                                </Switcher>

                                {#if row.availableTargets.length > 6}
                                    <label class="select-label">
                                        <span class="subtext">more targets:</span>
                                        <select
                                            class="w8n-select"
                                            value={row.targetFormat}
                                            aria-label="target format for {row.file.name}"
                                            onchange={(e) => {
                                                updateRow(row.id, {
                                                    targetFormat: (
                                                        e.currentTarget as HTMLSelectElement
                                                    ).value,
                                                });
                                            }}
                                        >
                                            {#each row.availableTargets as fmt}
                                                <option value={fmt}>{fmt}</option>
                                            {/each}
                                        </select>
                                    </label>
                                {/if}
                            </div>
                        {/if}

                        {#if row.detected.category === "image" && !["sha256", "sha512", "blake3", "base64", "hex"].includes(row.targetFormat)}
                            <div class="row-options-grid">
                                <label class="option-field">
                                    <span class="subtext">quality ({row.quality}%)</span>
                                    <input
                                        type="range"
                                        min="10"
                                        max="100"
                                        step="5"
                                        value={row.quality}
                                        oninput={(e) =>
                                            updateRow(row.id, {
                                                quality: Number(
                                                    (
                                                        e.currentTarget as HTMLInputElement
                                                    ).value
                                                ),
                                            })}
                                    />
                                </label>
                                <label class="option-field">
                                    <span class="subtext">resize max px</span>
                                    <select
                                        class="w8n-select"
                                        value={String(row.maxDimension)}
                                        onchange={(e) =>
                                            updateRow(row.id, {
                                                maxDimension: Number(
                                                    (
                                                        e.currentTarget as HTMLSelectElement
                                                    ).value
                                                ),
                                            })}
                                    >
                                        <option value="0">original size</option>
                                        <option value="1920">1920 px</option>
                                        <option value="1280">1280 px</option>
                                        <option value="800">800 px</option>
                                        <option value="512">512 px</option>
                                    </select>
                                </label>
                            </div>
                        {/if}

                        {#if row.detected.category === "audio" && !["sha256", "sha512", "blake3", "base64", "hex"].includes(row.targetFormat)}
                            <div class="row-options-grid">
                                <label class="option-field">
                                    <span class="subtext">bitrate</span>
                                    <select
                                        class="w8n-select"
                                        value={String(row.audioBitrateKbps)}
                                        onchange={(e) =>
                                            updateRow(row.id, {
                                                audioBitrateKbps: Number(
                                                    (
                                                        e.currentTarget as HTMLSelectElement
                                                    ).value
                                                ),
                                            })}
                                    >
                                        <option value="96">96 kbps</option>
                                        <option value="128">128 kbps</option>
                                        <option value="192">192 kbps</option>
                                        <option value="256">256 kbps</option>
                                        <option value="320">320 kbps</option>
                                    </select>
                                </label>
                                <label class="option-field">
                                    <span class="subtext">sample rate</span>
                                    <select
                                        class="w8n-select"
                                        value={String(row.audioSampleRate)}
                                        onchange={(e) =>
                                            updateRow(row.id, {
                                                audioSampleRate: Number(
                                                    (
                                                        e.currentTarget as HTMLSelectElement
                                                    ).value
                                                ),
                                            })}
                                    >
                                        <option value="22050">22050 hz</option>
                                        <option value="44100">44100 hz</option>
                                        <option value="48000">48000 hz</option>
                                    </select>
                                </label>
                                <label class="option-field">
                                    <span class="subtext">trim start (s)</span>
                                    <input
                                        type="number"
                                        class="w8n-input"
                                        min="0"
                                        step="0.5"
                                        value={row.trimStartSec}
                                        oninput={(e) =>
                                            updateRow(row.id, {
                                                trimStartSec: Number(
                                                    (
                                                        e.currentTarget as HTMLInputElement
                                                    ).value
                                                ),
                                            })}
                                    />
                                </label>
                                <label class="option-field">
                                    <span class="subtext">trim end (s, 0=full)</span>
                                    <input
                                        type="number"
                                        class="w8n-input"
                                        min="0"
                                        step="0.5"
                                        value={row.trimEndSec}
                                        oninput={(e) =>
                                            updateRow(row.id, {
                                                trimEndSec: Number(
                                                    (
                                                        e.currentTarget as HTMLInputElement
                                                    ).value
                                                ),
                                            })}
                                    />
                                </label>
                            </div>
                        {/if}

                        {#if row.detected.category === "video" && !["sha256", "sha512", "blake3", "base64", "hex"].includes(row.targetFormat)}
                            <div class="row-options-grid">
                                <label class="option-field">
                                    <span class="subtext">resolution</span>
                                    <select
                                        class="w8n-select"
                                        value={row.videoResolution}
                                        onchange={(e) =>
                                            updateRow(row.id, {
                                                videoResolution: (
                                                    e.currentTarget as HTMLSelectElement
                                                ).value as
                                                    | "original"
                                                    | "1080p"
                                                    | "720p"
                                                    | "480p",
                                            })}
                                    >
                                        <option value="original">original</option>
                                        <option value="1080p">1080p</option>
                                        <option value="720p">720p</option>
                                        <option value="480p">480p</option>
                                    </select>
                                </label>
                                <label class="option-field">
                                    <span class="subtext">mute audio track</span>
                                    <ActionButton
                                        id="mute-{row.id}"
                                        active={row.muteAudio}
                                        click={() =>
                                            updateRow(row.id, {
                                                muteAudio: !row.muteAudio,
                                            })}
                                    >
                                        <span>{row.muteAudio ? "muted" : "keep audio"}</span>
                                    </ActionButton>
                                </label>
                            </div>
                        {/if}

                        {#if row.detected.category === "pdf" && row.targetFormat === "pdf"}
                            <div class="row-options-grid">
                                <label class="option-field">
                                    <span class="subtext">rotate pages</span>
                                    <select
                                        class="w8n-select"
                                        value={String(row.pdfRotateDegrees)}
                                        onchange={(e) =>
                                            updateRow(row.id, {
                                                pdfRotateDegrees: Number(
                                                    (
                                                        e.currentTarget as HTMLSelectElement
                                                    ).value
                                                ) as 0 | 90 | 180 | 270,
                                            })}
                                    >
                                        <option value="0">0 deg</option>
                                        <option value="90">90 deg</option>
                                        <option value="180">180 deg</option>
                                        <option value="270">270 deg</option>
                                    </select>
                                </label>
                                <label class="option-field">
                                    <span class="subtext">page range / order (e.g. 1-2 or 2,1)</span>
                                    <input
                                        type="text"
                                        class="w8n-input"
                                        placeholder="all pages"
                                        value={row.pdfPageRange}
                                        oninput={(e) =>
                                            updateRow(row.id, {
                                                pdfPageRange: (
                                                    e.currentTarget as HTMLInputElement
                                                ).value,
                                            })}
                                    />
                                </label>
                            </div>
                        {/if}

                        {#if row.detected.category === "subtitle" && (row.targetFormat === "srt" || row.targetFormat === "vtt")}
                            <div class="row-options-grid">
                                <label class="option-field">
                                    <span class="subtext">time-shift offset (ms)</span>
                                    <input
                                        type="number"
                                        class="w8n-input"
                                        step="100"
                                        value={row.subtitleOffsetMs}
                                        oninput={(e) =>
                                            updateRow(row.id, {
                                                subtitleOffsetMs: Number(
                                                    (
                                                        e.currentTarget as HTMLInputElement
                                                    ).value
                                                ),
                                            })}
                                    />
                                </label>
                            </div>
                        {/if}

                        {#if row.archiveEntries && row.archiveEntries.length > 0}
                            <div class="archive-entries-box">
                                <span class="subtext">
                                    archive contents ({row.archiveEntries.length} files):
                                </span>
                                <div class="archive-entries-list">
                                    {#each row.archiveEntries as entry}
                                        <div class="archive-entry-item">
                                            <span class="entry-path">
                                                {entry.path} ({formatBytes(entry.size)})
                                            </span>
                                            <ActionButton
                                                id="extract-{row.id}-{entry.path}"
                                                click={() =>
                                                    extractSingleArchiveFile(
                                                        row,
                                                        entry.path
                                                    )}
                                            >
                                                <span>extract</span>
                                            </ActionButton>
                                        </div>
                                    {/each}
                                </div>
                            </div>
                        {/if}

                        {#if row.errorMessage}
                            <div class="row-error-text" data-testid="row-error">
                                {row.errorMessage}
                            </div>
                        {/if}

                        {#if row.output?.textPreview}
                            <pre class="row-text-preview">{row.output.textPreview}</pre>
                        {/if}

                        <ButtonRow>
                            {#if row.status === "running"}
                                <ActionButton
                                    id="cancel-{row.id}"
                                    click={() => cancelRow(row.id)}
                                >
                                    <span>cancel</span>
                                </ActionButton>
                            {:else}
                                <ActionButton
                                    id="run-{row.id}"
                                    active={row.status === "ready"}
                                    click={() => runSingleRow(row.id)}
                                >
                                    <span>convert</span>
                                </ActionButton>
                            {/if}

                            {#if row.status === "done" && row.output}
                                <ActionButton
                                    id="download-{row.id}"
                                    active={true}
                                    click={() => downloadOutput(row.output!)}
                                >
                                    <span>
                                        download ({formatBytes(row.output.bytes.byteLength)})
                                    </span>
                                </ActionButton>
                                <ActionButton
                                    id="share-{row.id}"
                                    disabled={row.sharing}
                                    click={() => sendOutputToShare(row.id)}
                                >
                                    <span>
                                        {row.sharing ? "encrypting..." : "send to share"}
                                    </span>
                                </ActionButton>
                            {/if}

                            <ActionButton
                                id="remove-{row.id}"
                                click={() => removeRow(row.id)}
                            >
                                <span>remove</span>
                            </ActionButton>
                        </ButtonRow>
                    </div>
                {/each}
            </div>
        {/if}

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
    </ToolPage>
</DropReceiver>

<style>
    :global(#convert-page-container) {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;
        min-height: 100%;
    }

    .converter-toolbar,
    .quick-paste-card,
    .convert-row-card {
        display: flex;
        flex-direction: column;
        gap: 10px;
        width: 100%;
        min-width: 0;
        box-sizing: border-box;
        padding: 12px;
        background: var(--button);
        border-radius: var(--border-radius);
        box-shadow: var(--button-box-shadow);
    }

    .meta-toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        width: 100%;
        min-width: 0;
        flex-wrap: wrap;
    }

    .meta-toggle-copy {
        display: flex;
        flex-direction: column;
        gap: 2px;
        flex: 1 1 180px;
        min-width: 0;
    }

    .meta-title {
        font-size: 13px;
        font-weight: 500;
        color: var(--secondary);
    }

    .capability-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 6px 12px;
        width: 100%;
        min-width: 0;
        padding: 0;
        font-size: 11.5px;
    }

    .quick-paste-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        width: 100%;
        min-width: 0;
    }

    .select-label {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        max-width: 100%;
    }

    .w8n-select,
    .w8n-input,
    .w8n-textarea {
        background: var(--primary);
        color: var(--secondary);
        border: 1px solid var(--button-stroke);
        border-radius: calc(var(--border-radius) * 0.65);
        padding: 6px 10px;
        font-family: var(--font-mono);
        font-size: 13px;
        min-width: 0;
        max-width: 100%;
        box-sizing: border-box;
    }

    .w8n-textarea {
        width: 100%;
        resize: vertical;
    }

    .batch-bar {
        display: flex;
        flex-direction: column;
        width: 100%;
        min-width: 0;
    }

    .convert-rows-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
        width: 100%;
        min-width: 0;
    }

    .row-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        min-width: 0;
        flex-wrap: wrap;
    }

    .row-file-meta {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        flex: 1 1 160px;
    }

    .row-filename {
        font-family: var(--font-mono);
        font-size: 13px;
        font-weight: 500;
        color: var(--secondary);
        overflow-wrap: anywhere;
    }

    .row-submeta {
        padding: 0;
    }

    .row-status-badge {
        font-family: var(--font-mono);
        font-size: 11.5px;
        padding: 3px 8px;
        border-radius: 6px;
        background: var(--button-elevated);
        color: var(--secondary);
    }

    .row-status-badge.done {
        background: var(--green);
        color: var(--primary);
    }

    .row-status-badge.error {
        background: var(--red);
        color: var(--white);
    }

    .row-target-section {
        display: flex;
        flex-direction: column;
        gap: 6px;
        width: 100%;
        min-width: 0;
    }

    .row-options-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 140px), 1fr));
        gap: 8px;
        width: 100%;
        min-width: 0;
    }

    .option-field {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
    }

    .archive-entries-box {
        display: flex;
        flex-direction: column;
        gap: 6px;
        width: 100%;
        min-width: 0;
        padding: 8px;
        background: var(--primary);
        border-radius: calc(var(--border-radius) * 0.65);
    }

    .archive-entries-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        max-height: 180px;
        overflow-y: auto;
        width: 100%;
        min-width: 0;
    }

    .archive-entry-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        min-width: 0;
        flex-wrap: wrap;
    }

    .entry-path {
        font-family: var(--font-mono);
        font-size: 12px;
        overflow-wrap: anywhere;
        min-width: 0;
        flex: 1 1 120px;
    }

    .row-error-text {
        color: var(--red);
        font-size: 12.5px;
        font-weight: 500;
        overflow-wrap: anywhere;
    }

    .row-text-preview {
        margin: 0;
        padding: 8px;
        background: var(--primary);
        border-radius: calc(var(--border-radius) * 0.65);
        font-family: var(--font-mono);
        font-size: 11.5px;
        color: var(--secondary);
        max-height: 120px;
        overflow: auto;
        max-width: 100%;
        box-sizing: border-box;
    }

    .explainer {
        display: flex;
        flex-direction: column;
        gap: calc(var(--padding) * 1.5);
        width: 100%;
        min-width: 0;
        padding-top: var(--padding);
    }
</style>
