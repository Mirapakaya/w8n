// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import {
    runConverterJobInWorker,
    extractArchiveEntries,
    inspectArchiveBytes,
    createZipArchive,
    mergePdfs,
    imagesToPdf,
    encodeGifRgba,
    encodeAnimatedWebp,
    type ConvertJobOptions,
    type RgbaImage,
    type ArchiveEntryData,
} from "@w8n/core";

export type ConverterWorkerRequest =
    | {
          id: string;
          op: "convert";
          inputBytes: Uint8Array;
          filename: string;
          mimeType: string;
          options: ConvertJobOptions;
          decodedRgba?: RgbaImage;
      }
    | {
          id: string;
          op: "inspectArchive";
          inputBytes: Uint8Array;
          filename: string;
      }
    | {
          id: string;
          op: "extractArchiveEntry";
          inputBytes: Uint8Array;
          filename: string;
          entryPath: string;
      }
    | {
          id: string;
          op: "zipBatch";
          entries: ArchiveEntryData[];
      }
    | {
          id: string;
          op: "mergePdfs";
          pdfBuffers: Uint8Array[];
          stripMetadata?: boolean;
      }
    | {
          id: string;
          op: "imagesToPdf";
          images: RgbaImage[];
          stripMetadata?: boolean;
          rotateDegrees?: 0 | 90 | 180 | 270;
      }
    | {
          id: string;
          op: "encodeAnimatedGif";
          frames: (RgbaImage & { delayMs?: number })[];
      }
    | {
          id: string;
          op: "encodeAnimatedWebp";
          frames: { webpBytes: Uint8Array; durationMs: number }[];
          width: number;
          height: number;
      };

async function tryDecodeWithOffscreenCanvas(
    inputBytes: Uint8Array,
    mimeType: string,
    maxDimension?: number
): Promise<RgbaImage | undefined> {
    if (
        typeof OffscreenCanvas === "undefined" ||
        typeof createImageBitmap === "undefined"
    ) {
        return undefined;
    }
    try {
        const blob = new Blob([inputBytes as unknown as BlobPart], {
            type: mimeType || "application/octet-stream",
        });
        const bitmap = await createImageBitmap(blob);
        let width = bitmap.width;
        let height = bitmap.height;
        if (maxDimension && maxDimension > 0) {
            const maxDim = Math.max(width, height);
            if (maxDim > maxDimension) {
                const scale = maxDimension / maxDim;
                width = Math.max(1, Math.round(width * scale));
                height = Math.max(1, Math.round(height * scale));
            }
        }
        const canvas = new OffscreenCanvas(width, height);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
            bitmap.close();
            return undefined;
        }
        ctx.drawImage(bitmap, 0, 0, width, height);
        bitmap.close();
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
    } catch {
        return undefined;
    }
}

async function tryEncodeWithOffscreenCanvas(
    rgba: RgbaImage,
    targetFormat: string,
    quality = 90
): Promise<Uint8Array | undefined> {
    if (typeof OffscreenCanvas === "undefined") {
        return undefined;
    }
    const fmt = targetFormat.toLowerCase();
    if (fmt !== "jpg" && fmt !== "jpeg" && fmt !== "webp" && fmt !== "avif") {
        return undefined;
    }
    const targetMime =
        fmt === "jpg" || fmt === "jpeg"
            ? "image/jpeg"
            : fmt === "webp"
              ? "image/webp"
              : "image/avif";
    try {
        const canvas = new OffscreenCanvas(rgba.width, rgba.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) return undefined;
        const clamped = new Uint8ClampedArray(rgba.width * rgba.height * 4);
        clamped.set(rgba.data);
        const imgData = new ImageData(clamped, rgba.width, rgba.height);
        ctx.putImageData(imgData, 0, 0);
        const blob = await canvas.convertToBlob({
            type: targetMime,
            quality: Math.max(0.1, Math.min(1, quality / 100)),
        });
        if (!blob || (fmt === "avif" && blob.type !== "image/avif")) {
            return undefined;
        }
        return new Uint8Array(await blob.arrayBuffer());
    } catch {
        return undefined;
    }
}

self.onmessage = async (event: MessageEvent<ConverterWorkerRequest>) => {
    const req = event.data;
    if (!req || !req.id) return;

    const postProgress = (pct: number) => {
        self.postMessage({ id: req.id, type: "progress", progress: pct });
    };

    try {
        postProgress(15);

        if (req.op === "convert") {
            let rgba = req.decodedRgba;
            const target = req.options.targetFormat.toLowerCase();

            if (
                !rgba &&
                (req.mimeType.startsWith("image/") ||
                    /\.(png|jpe?g|webp|avif|gif|bmp|ico|svg|heic|heif)$/i.test(
                        req.filename
                    ))
            ) {
                rgba = await tryDecodeWithOffscreenCanvas(
                    req.inputBytes,
                    req.mimeType,
                    req.options.maxDimension
                );
            }

            postProgress(50);

            if (
                rgba &&
                (target === "jpg" ||
                    target === "jpeg" ||
                    target === "webp" ||
                    target === "avif")
            ) {
                const canvasBytes = await tryEncodeWithOffscreenCanvas(
                    rgba,
                    target,
                    req.options.quality ?? 90
                );
                if (canvasBytes) {
                    const base =
                        req.filename.replace(/\.[^.]+$/, "") || "converted";
                    const ext = target === "jpeg" ? "jpg" : target;
                    const mime =
                        ext === "jpg"
                            ? "image/jpeg"
                            : ext === "webp"
                              ? "image/webp"
                              : "image/avif";
                    postProgress(100);
                    self.postMessage(
                        {
                            id: req.id,
                            type: "done",
                            result: {
                                filename: `${base}.${ext}`,
                                mimeType: mime,
                                bytes: canvasBytes,
                            },
                        },
                        { transfer: [canvasBytes.buffer] }
                    );
                    return;
                }
                if (target === "avif") {
                    throw new Error(
                        "this browser does not support native avif encoding in canvas"
                    );
                }
            }

            const out = await runConverterJobInWorker(
                req.inputBytes,
                req.filename,
                req.mimeType,
                req.options,
                rgba
            );
            postProgress(100);
            self.postMessage(
                { id: req.id, type: "done", result: out },
                { transfer: [out.bytes.buffer] }
            );
            return;
        }

        if (req.op === "inspectArchive") {
            const entries = await inspectArchiveBytes(
                req.inputBytes,
                req.filename
            );
            postProgress(100);
            self.postMessage({
                id: req.id,
                type: "done",
                result: { entries },
            });
            return;
        }

        if (req.op === "extractArchiveEntry") {
            const entries = await extractArchiveEntries(
                req.inputBytes,
                req.filename
            );
            const found = entries.find((e) => e.path === req.entryPath);
            if (!found) {
                throw new Error(`archive entry not found: ${req.entryPath}`);
            }
            const leafName =
                found.path.split("/").pop() || found.path || "extracted.bin";
            postProgress(100);
            self.postMessage(
                {
                    id: req.id,
                    type: "done",
                    result: {
                        filename: leafName,
                        mimeType: "application/octet-stream",
                        bytes: found.data,
                    },
                },
                { transfer: [found.data.buffer] }
            );
            return;
        }

        if (req.op === "zipBatch") {
            const zipBytes = await createZipArchive(req.entries);
            postProgress(100);
            self.postMessage(
                {
                    id: req.id,
                    type: "done",
                    result: {
                        filename: "w8n-converted.zip",
                        mimeType: "application/zip",
                        bytes: zipBytes,
                    },
                },
                { transfer: [zipBytes.buffer] }
            );
            return;
        }

        if (req.op === "mergePdfs") {
            const merged = await mergePdfs(req.pdfBuffers, {
                stripMetadata: req.stripMetadata ?? true,
            });
            postProgress(100);
            self.postMessage(
                {
                    id: req.id,
                    type: "done",
                    result: {
                        filename: "merged.pdf",
                        mimeType: "application/pdf",
                        bytes: merged,
                    },
                },
                { transfer: [merged.buffer] }
            );
            return;
        }

        if (req.op === "imagesToPdf") {
            const pdfBytes = await imagesToPdf(req.images, {
                stripMetadata: req.stripMetadata ?? true,
                rotateDegrees: req.rotateDegrees,
            });
            postProgress(100);
            self.postMessage(
                {
                    id: req.id,
                    type: "done",
                    result: {
                        filename: "images.pdf",
                        mimeType: "application/pdf",
                        bytes: pdfBytes,
                    },
                },
                { transfer: [pdfBytes.buffer] }
            );
            return;
        }

        if (req.op === "encodeAnimatedGif") {
            const gifBytes = encodeGifRgba(req.frames, 0);
            postProgress(100);
            self.postMessage(
                {
                    id: req.id,
                    type: "done",
                    result: {
                        filename: "animated.gif",
                        mimeType: "image/gif",
                        bytes: gifBytes,
                    },
                },
                { transfer: [gifBytes.buffer] }
            );
            return;
        }

        if (req.op === "encodeAnimatedWebp") {
            const webpBytes = encodeAnimatedWebp(
                req.frames,
                req.width,
                req.height,
                0
            );
            postProgress(100);
            self.postMessage(
                {
                    id: req.id,
                    type: "done",
                    result: {
                        filename: "animated.webp",
                        mimeType: "image/webp",
                        bytes: webpBytes,
                    },
                },
                { transfer: [webpBytes.buffer] }
            );
            return;
        }
    } catch (err) {
        self.postMessage({
            id: req.id,
            type: "error",
            error:
                err instanceof Error ? err.message : "worker conversion failed",
        });
    }
};
