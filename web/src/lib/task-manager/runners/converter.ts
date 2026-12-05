// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import ConverterWorker from "$lib/task-manager/workers/converter?worker";
import FFmpegWorker from "$lib/task-manager/workers/ffmpeg?worker";
import {
    assertWithinMemoryGuard,
    detectConverterInput,
    buildOutputFilename,
    getTargetMimeType,
    decodePureImageToRgba,
    extractPdfText,
    type ConvertJobOptions,
    type ConvertedOutput,
    type RgbaImage,
    type ArchiveEntryInfo,
    type ArchiveEntryData,
} from "@w8n/core";

export interface BrowserConverterCapabilities {
    offscreenCanvas: boolean;
    webCodecsVideo: boolean;
    webCodecsAudio: boolean;
    imageDecoder: boolean;
    avifEncode: boolean;
    webpEncode: boolean;
    heicDecode: boolean;
    libavWorker: boolean;
}

export async function detectBrowserCapabilities(): Promise<BrowserConverterCapabilities> {
    if (typeof window === "undefined") {
        return {
            offscreenCanvas: false,
            webCodecsVideo: false,
            webCodecsAudio: false,
            imageDecoder: false,
            avifEncode: false,
            webpEncode: true,
            heicDecode: false,
            libavWorker: true,
        };
    }

    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 2;
    const avifUrl = canvas.toDataURL("image/avif");
    const webpUrl = canvas.toDataURL("image/webp");

    let heicDecode = false;
    const winAny = window as unknown as {
        ImageDecoder?: { isTypeSupported?: (mime: string) => Promise<boolean> };
        VideoDecoder?: unknown;
        AudioDecoder?: unknown;
    };
    if (typeof winAny.ImageDecoder?.isTypeSupported === "function") {
        try {
            heicDecode = await winAny.ImageDecoder.isTypeSupported(
                "image/heic"
            );
        } catch {
            heicDecode = false;
        }
    }

    return {
        offscreenCanvas: typeof OffscreenCanvas !== "undefined",
        webCodecsVideo: typeof winAny.VideoDecoder !== "undefined",
        webCodecsAudio: typeof winAny.AudioDecoder !== "undefined",
        imageDecoder: typeof winAny.ImageDecoder !== "undefined",
        avifEncode: avifUrl.startsWith("data:image/avif"),
        webpEncode: webpUrl.startsWith("data:image/webp"),
        heicDecode,
        libavWorker: typeof Worker !== "undefined",
    };
}

export async function decodeDomImageToRgba(
    inputBytes: Uint8Array,
    filename: string,
    mimeType: string,
    maxDimension?: number
): Promise<RgbaImage> {
    const ext = filename.split(".").pop()?.toLowerCase() || "";
    if (ext === "tiff" || ext === "tif") {
        return decodePureImageToRgba(inputBytes, "tiff");
    }

    if (typeof document !== "undefined") {
        try {
            const effectiveMime =
                ext === "svg"
                    ? "image/svg+xml"
                    : mimeType || "application/octet-stream";
            const blob = new Blob([inputBytes as unknown as BlobPart], {
                type: effectiveMime,
            });
            const url = URL.createObjectURL(blob);
            try {
                const img = await new Promise<HTMLImageElement>(
                    (resolve, reject) => {
                        const el = new Image();
                        el.onload = () => resolve(el);
                        el.onerror = () =>
                            reject(new Error(`failed to decode ${filename}`));
                        el.src = url;
                    }
                );

                let width = img.naturalWidth || img.width || 512;
                let height = img.naturalHeight || img.height || 512;
                if (maxDimension && maxDimension > 0) {
                    const maxDim = Math.max(width, height);
                    if (maxDim > maxDimension) {
                        const scale = maxDimension / maxDim;
                        width = Math.max(1, Math.round(width * scale));
                        height = Math.max(1, Math.round(height * scale));
                    }
                }
                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                if (!ctx) throw new Error("2d canvas context unavailable");
                ctx.drawImage(img, 0, 0, width, height);
                const imgData = ctx.getImageData(0, 0, width, height);
                return {
                    width,
                    height,
                    data: new Uint8Array(
                        imgData.data.buffer,
                        imgData.data.byteOffset,
                        imgData.data.byteLength
                    ),
                };
            } finally {
                URL.revokeObjectURL(url);
            }
        } catch {
            // Fall through to pure-TS decoder
        }
    }

    return decodePureImageToRgba(inputBytes, ext);
}

export async function encodeRgbaViaDomCanvas(
    rgba: RgbaImage,
    targetFormat: "jpg" | "webp" | "avif" | "png",
    quality = 90
): Promise<Uint8Array> {
    const canvas = document.createElement("canvas");
    canvas.width = rgba.width;
    canvas.height = rgba.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2d canvas context unavailable");

    if (targetFormat === "jpg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, rgba.width, rgba.height);
    }

    const clamped = new Uint8ClampedArray(rgba.width * rgba.height * 4);
    clamped.set(rgba.data);
    const imgData = new ImageData(clamped, rgba.width, rgba.height);
    ctx.putImageData(imgData, 0, 0);

    const mime =
        targetFormat === "jpg"
            ? "image/jpeg"
            : targetFormat === "webp"
              ? "image/webp"
              : targetFormat === "avif"
                ? "image/avif"
                : "image/png";

    const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(
            resolve,
            mime,
            Math.max(0.1, Math.min(1, quality / 100))
        )
    );
    if (!blob || (targetFormat === "avif" && blob.type !== "image/avif")) {
        throw new Error(
            `browser canvas does not support encoding ${targetFormat}`
        );
    }
    return new Uint8Array(await blob.arrayBuffer());
}

async function rasterizePdfBytesToRgba(pdfBytes: Uint8Array): Promise<RgbaImage> {
    const text = (await extractPdfText(pdfBytes)) || "pdf document";
    const width = 595;
    const height = 842;

    if (typeof document !== "undefined") {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, width, height);
            ctx.fillStyle = "#111111";
            ctx.font = "14px monospace";
            const lines = text.split(/\r?\n/);
            let y = 48;
            for (const line of lines) {
                if (y > height - 48) break;
                ctx.fillText(line.slice(0, 74), 40, y);
                y += 20;
            }
            const imgData = ctx.getImageData(0, 0, width, height);
            return {
                width,
                height,
                data: new Uint8Array(
                    imgData.data.buffer,
                    imgData.data.byteOffset,
                    imgData.data.byteLength
                ),
            };
        }
    }

    const white = new Uint8Array(width * height * 4);
    white.fill(255);
    return { width, height, data: white };
}

async function extractVideoFramesInDom(
    file: File,
    maxFrames = 12,
    maxDim = 360
): Promise<{
    width: number;
    height: number;
    rgbaFrames: (RgbaImage & { delayMs: number })[];
    webpFrames: { webpBytes: Uint8Array; durationMs: number }[];
}> {
    const url = URL.createObjectURL(file);
    try {
        const video = document.createElement("video");
        video.muted = true;
        video.playsInline = true;
        video.preload = "auto";
        video.src = url;

        await new Promise<void>((resolve, reject) => {
            video.onloadedmetadata = () => resolve();
            video.onerror = () =>
                reject(new Error("could not decode video metadata"));
        });

        const duration =
            Number.isFinite(video.duration) && video.duration > 0
                ? Math.min(video.duration, 6)
                : 1.5;
        const rawW = video.videoWidth || 320;
        const rawH = video.videoHeight || 240;
        const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
        const width = Math.max(16, Math.round(rawW * scale));
        const height = Math.max(16, Math.round(rawH * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("2d canvas context unavailable");

        const frameCount = Math.max(2, Math.min(maxFrames, Math.ceil(duration * 6)));
        const stepSec = duration / frameCount;
        const delayMs = Math.max(80, Math.round(stepSec * 1000));

        const rgbaFrames: (RgbaImage & { delayMs: number })[] = [];
        const webpFrames: { webpBytes: Uint8Array; durationMs: number }[] = [];

        for (let i = 0; i < frameCount; i++) {
            video.currentTime = Math.min(duration, i * stepSec);
            await new Promise<void>((resolve) => {
                const onSeek = () => {
                    video.removeEventListener("seeked", onSeek);
                    resolve();
                };
                video.addEventListener("seeked", onSeek);
            });
            ctx.drawImage(video, 0, 0, width, height);
            const imgData = ctx.getImageData(0, 0, width, height);
            const dataCopy = new Uint8Array(imgData.data.byteLength);
            dataCopy.set(imgData.data);
            rgbaFrames.push({ width, height, data: dataCopy, delayMs });

            const webpBlob = await new Promise<Blob | null>((resolve) =>
                canvas.toBlob(resolve, "image/webp", 0.85)
            );
            if (webpBlob) {
                webpFrames.push({
                    webpBytes: new Uint8Array(await webpBlob.arrayBuffer()),
                    durationMs: delayMs,
                });
            }
        }

        return { width, height, rgbaFrames, webpFrames };
    } finally {
        URL.revokeObjectURL(url);
    }
}

function dispatchWorkerRequest<T>(
    payload: Record<string, unknown>,
    transfer: Transferable[] = [],
    onProgress?: (pct: number) => void,
    registerCancel?: (cancelFn: () => void) => void
): Promise<T> {
    return new Promise<T>((resolve, reject) => {
        const worker = new ConverterWorker();
        let settled = false;

        const cleanup = () => {
            if (!settled) {
                settled = true;
                worker.terminate();
            }
        };

        if (registerCancel) {
            registerCancel(() => {
                if (!settled) {
                    cleanup();
                    reject(new Error("cancelled"));
                }
            });
        }

        worker.onmessage = (ev: MessageEvent) => {
            const msg = ev.data;
            if (!msg) return;
            if (msg.type === "progress" && onProgress) {
                onProgress(msg.progress);
                return;
            }
            if (msg.type === "done") {
                cleanup();
                resolve(msg.result as T);
                return;
            }
            if (msg.type === "error") {
                cleanup();
                reject(new Error(msg.error || "worker conversion error"));
            }
        };

        worker.onerror = (err) => {
            cleanup();
            reject(new Error(err.message || "converter worker crashed"));
        };

        worker.postMessage(payload, transfer);
    });
}

function runLibavMediaJob(
    file: File,
    options: ConvertJobOptions,
    onProgress?: (pct: number) => void,
    registerCancel?: (cancelFn: () => void) => void
): Promise<ConvertedOutput> {
    return new Promise<ConvertedOutput>((resolve, reject) => {
        const worker = new FFmpegWorker();
        let settled = false;
        let totalDuration = 0;

        const cleanup = () => {
            if (!settled) {
                settled = true;
                worker.terminate();
            }
        };

        if (registerCancel) {
            registerCancel(() => {
                if (!settled) {
                    cleanup();
                    reject(new Error("cancelled"));
                }
            });
        }

        const target = options.targetFormat.toLowerCase();
        const outName = buildOutputFilename(file.name, target);
        const outMime = getTargetMimeType(target);
        const sourceExt = file.name.split(".").pop()?.toLowerCase() || "";

        const args: string[] = [];

        if (options.trimStartSec && options.trimStartSec > 0) {
            args.push("-ss", String(options.trimStartSec));
        }
        if (
            options.trimEndSec &&
            options.trimEndSec > (options.trimStartSec || 0)
        ) {
            args.push("-to", String(options.trimEndSec));
        }

        if (options.stripMetadata !== false) {
            args.push("-map_metadata", "-1");
        }

        const isAudioTarget = [
            "mp3",
            "wav",
            "ogg",
            "opus",
            "flac",
            "m4a",
        ].includes(target);
        const isRemuxCandidate =
            !options.videoResolution || options.videoResolution === "original"
                ? (target === "mkv" ||
                      target === "mp4" ||
                      target === "webm") &&
                  !options.videoBitrateKbps &&
                  (target === sourceExt || target === "mkv")
                : false;

        let variant: "remux" | "encode" = "encode";

        if (isAudioTarget) {
            args.push("-vn");
            if (options.audioSampleRate) {
                args.push("-ar", String(options.audioSampleRate));
            }
            if (target !== "wav" && target !== "flac") {
                const br = options.audioBitrateKbps || 192;
                args.push("-b:a", `${br}k`);
            }
            const ffFmt = target === "m4a" ? "ipod" : target;
            args.push("-f", ffFmt);
        } else if (target === "gif") {
            args.push(
                "-vf",
                "scale=360:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse",
                "-loop",
                "0",
                "-f",
                "gif"
            );
        } else if (isRemuxCandidate) {
            variant = "remux";
            args.push("-c:v", "copy");
            if (options.muteAudio) {
                args.push("-an");
            } else {
                args.push("-c:a", "copy");
            }
        } else {
            if (
                options.videoResolution &&
                options.videoResolution !== "original"
            ) {
                const h =
                    options.videoResolution === "1080p"
                        ? 1080
                        : options.videoResolution === "720p"
                          ? 720
                          : 480;
                args.push("-vf", `scale=-2:${h}`);
            }
            if (options.videoBitrateKbps) {
                args.push("-b:v", `${options.videoBitrateKbps}k`);
            }
            if (options.muteAudio) {
                args.push("-an");
            }
        }

        const typedFile = file.type
            ? file
            : new File([file], file.name, {
                  type: getTargetMimeType(sourceExt) || "video/mp4",
              });

        worker.onmessage = async (event: MessageEvent) => {
            const ed = event.data?.appFFmpegWorker;
            if (!ed) return;

            if (ed.progress) {
                if (ed.progress.duration) {
                    totalDuration = ed.progress.duration;
                }
                if (onProgress && totalDuration > 0 && ed.progress.durationProcessed) {
                    const pct = Math.min(
                        95,
                        Math.round(
                            (ed.progress.durationProcessed / totalDuration) *
                                100
                        )
                    );
                    onProgress(pct);
                }
            }

            if (ed.render) {
                const renderedBlob = ed.render as Blob;
                const bytes = new Uint8Array(await renderedBlob.arrayBuffer());
                cleanup();
                resolve({
                    filename: outName,
                    mimeType: outMime,
                    bytes,
                });
            }

            if (ed.error) {
                cleanup();
                reject(new Error(String(ed.error)));
            }
        };

        worker.onerror = (e) => {
            cleanup();
            reject(new Error(e.message || "media worker crashed"));
        };

        worker.postMessage({
            appFFmpegWorker: {
                variant,
                files: [typedFile],
                args,
                output: {
                    type: outMime,
                    format: target === "m4a" ? "m4a" : target,
                },
                yesthreads: false,
            },
        });
    });
}

export async function executeConverterJob(
    file: File,
    options: ConvertJobOptions,
    onProgress?: (pct: number) => void,
    registerCancel?: (cancelFn: () => void) => void
): Promise<ConvertedOutput> {
    assertWithinMemoryGuard(file.size, file.name);

    const headerSlice = new Uint8Array(
        await file.slice(0, 16).arrayBuffer()
    );
    const detected = detectConverterInput(file.name, file.type, headerSlice);
    const target = options.targetFormat.toLowerCase();

    // Video to animated WebP or animated GIF via frame extraction + Worker muxer
    if (
        detected.category === "video" &&
        (target === "webp" || target === "gif")
    ) {
        try {
            if (onProgress) onProgress(20);
            const extracted = await extractVideoFramesInDom(
                file,
                12,
                options.videoResolution === "480p" ? 480 : 360
            );
            if (onProgress) onProgress(60);

            if (target === "webp" && extracted.webpFrames.length > 0) {
                const res = await dispatchWorkerRequest<ConvertedOutput>(
                    {
                        id: `${file.name}-anim-webp`,
                        op: "encodeAnimatedWebp",
                        frames: extracted.webpFrames,
                        width: extracted.width,
                        height: extracted.height,
                    },
                    [],
                    onProgress,
                    registerCancel
                );
                return {
                    ...res,
                    filename: buildOutputFilename(file.name, "webp"),
                };
            }

            if (target === "gif" && extracted.rgbaFrames.length > 0) {
                const res = await dispatchWorkerRequest<ConvertedOutput>(
                    {
                        id: `${file.name}-anim-gif`,
                        op: "encodeAnimatedGif",
                        frames: extracted.rgbaFrames,
                    },
                    [],
                    onProgress,
                    registerCancel
                );
                return {
                    ...res,
                    filename: buildOutputFilename(file.name, "gif"),
                };
            }
        } catch {
            // Fall through to libav worker for GIF
        }
    }

    // Audio / Video transcoding & remuxing via libav.js Worker (except pure-TS WAV -> WAV or hashes)
    const isHashTarget = [
        "sha256",
        "sha512",
        "blake3",
        "base64",
        "hex",
    ].includes(target);

    if (
        !isHashTarget &&
        (detected.category === "video" ||
            (detected.category === "audio" &&
                !(detected.extension === "wav" && target === "wav")))
    ) {
        return runLibavMediaJob(file, options, onProgress, registerCancel);
    }

    const inputBytes = new Uint8Array(await file.arrayBuffer());
    let decodedRgba: RgbaImage | undefined;

    if (detected.category === "image" && !isHashTarget) {
        const sameLosslessStrip =
            !options.maxDimension &&
            (options.stripMetadata ?? true) &&
            ((detected.extension === "jpg" && target === "jpg") ||
                (detected.extension === "png" && target === "png") ||
                (detected.extension === "webp" && target === "webp"));

        if (!sameLosslessStrip) {
            decodedRgba = await decodeDomImageToRgba(
                inputBytes,
                file.name,
                file.type,
                options.maxDimension
            );
            if (
                target === "jpg" ||
                target === "webp" ||
                target === "avif"
            ) {
                const encodedBytes = await encodeRgbaViaDomCanvas(
                    decodedRgba,
                    target,
                    options.quality ?? 90
                );
                if (onProgress) onProgress(100);
                return {
                    filename: buildOutputFilename(file.name, target),
                    mimeType: getTargetMimeType(target),
                    bytes: encodedBytes,
                };
            }
        }
    }

    if (
        detected.category === "pdf" &&
        (target === "png" || target === "jpg")
    ) {
        decodedRgba = await rasterizePdfBytesToRgba(inputBytes);
        if (target === "jpg") {
            const jpgBytes = await encodeRgbaViaDomCanvas(
                decodedRgba,
                "jpg",
                options.quality ?? 90
            );
            if (onProgress) onProgress(100);
            return {
                filename: buildOutputFilename(file.name, "jpg"),
                mimeType: "image/jpeg",
                bytes: jpgBytes,
            };
        }
    }

    return dispatchWorkerRequest<ConvertedOutput>(
        {
            id: `${file.name}-${Date.now()}`,
            op: "convert",
            inputBytes,
            filename: file.name,
            mimeType: file.type,
            options,
            decodedRgba,
        },
        [inputBytes.buffer],
        onProgress,
        registerCancel
    );
}

export async function inspectArchiveInWorker(
    file: File
): Promise<ArchiveEntryInfo[]> {
    assertWithinMemoryGuard(file.size, file.name);
    const inputBytes = new Uint8Array(await file.arrayBuffer());
    const res = await dispatchWorkerRequest<{ entries: ArchiveEntryInfo[] }>(
        {
            id: `inspect-${file.name}`,
            op: "inspectArchive",
            inputBytes,
            filename: file.name,
        },
        [inputBytes.buffer]
    );
    return res.entries;
}

export async function extractSingleArchiveEntryInWorker(
    file: File,
    entryPath: string
): Promise<ConvertedOutput> {
    assertWithinMemoryGuard(file.size, file.name);
    const inputBytes = new Uint8Array(await file.arrayBuffer());
    return dispatchWorkerRequest<ConvertedOutput>(
        {
            id: `extract-${file.name}-${entryPath}`,
            op: "extractArchiveEntry",
            inputBytes,
            filename: file.name,
            entryPath,
        },
        [inputBytes.buffer]
    );
}

export async function bundleOutputsAsZipInWorker(
    entries: ArchiveEntryData[]
): Promise<ConvertedOutput> {
    return dispatchWorkerRequest<ConvertedOutput>({
        id: `zip-batch-${Date.now()}`,
        op: "zipBatch",
        entries,
    });
}

export async function mergePdfFilesInWorker(
    files: File[],
    stripMetadata = true
): Promise<ConvertedOutput> {
    const buffers: Uint8Array[] = [];
    for (const f of files) {
        assertWithinMemoryGuard(f.size, f.name);
        buffers.push(new Uint8Array(await f.arrayBuffer()));
    }
    return dispatchWorkerRequest<ConvertedOutput>({
        id: `merge-pdf-${Date.now()}`,
        op: "mergePdfs",
        pdfBuffers: buffers,
        stripMetadata,
    });
}

export async function mergeImagesToPdfInWorker(
    files: File[],
    stripMetadata = true,
    rotateDegrees: 0 | 90 | 180 | 270 = 0
): Promise<ConvertedOutput> {
    const images: RgbaImage[] = [];
    for (const f of files) {
        assertWithinMemoryGuard(f.size, f.name);
        const bytes = new Uint8Array(await f.arrayBuffer());
        const rgba = await decodeDomImageToRgba(bytes, f.name, f.type);
        images.push(rgba);
    }
    return dispatchWorkerRequest<ConvertedOutput>({
        id: `images-pdf-${Date.now()}`,
        op: "imagesToPdf",
        images,
        stripMetadata,
        rotateDegrees,
    });
}
