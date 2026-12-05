// SPDX-License-Identifier: MIT
/**
 * @w8n/core/converter — Local, self-contained file & data conversion engine.
 * Operated by Phireox Technologies Pvt Ltd.
 *
 * Categories supported:
 * 1. Images: png, jpg, webp, avif, gif, bmp, svg, ico, heic, heif, tiff -> png, jpg, webp, avif, gif, bmp, ico (multi-size), pdf
 * 2. Animated: video / image frames -> gif (LZW GIF89a) and animated webp (RIFF VP8X + ANIM + ANMF)
 * 3. Audio: wav pure-TS PCM codec + trimmer/resampler (plus libav.js worker for mp3, ogg, opus, flac, m4a, aac, webm)
 * 4. Video: container/transcode args + metadata stripping (executed via libav.js worker & WebCodecs)
 * 5. PDF: images to PDF, PDF metadata stripping, page rotation, page split/reorder, PDF merge, PDF text extraction
 * 6. Documents & Text: md, html, txt, docx -> html, md, txt, pdf
 * 7. Data: json, yaml, toml, csv, tsv, xml <-> json, yaml, toml, csv, tsv, xml
 * 8. Archives: zip, tar, tar.gz, gz -> inspect, extract single files, repackage as .zip, .tar, or .tar.gz
 * 9. Subtitles: srt, vtt, ass <-> srt, vtt with millisecond time-shift offset
 * 10. Hashes & Encoding: file or text -> SHA-256, SHA-512, BLAKE3, Base64, Hex
 */

import { sha256, sha512 } from '@noble/hashes/sha2.js';
import { blake3 } from '@noble/hashes/blake3.js';
import { bytesToHex, concatUint8Arrays } from './index.js';

export const MAX_CONVERTER_FILE_BYTES = 500 * 1024 * 1024; // 500 MB hard memory guard

export type ConverterCategory =
  | 'image'
  | 'video'
  | 'audio'
  | 'pdf'
  | 'document'
  | 'data'
  | 'archive'
  | 'subtitle'
  | 'hash';

export interface DetectedFileKind {
  extension: string;
  category: ConverterCategory;
  mimeType: string;
  label: string;
  validTargets: string[];
}

export interface RgbaImage {
  width: number;
  height: number;
  data: Uint8Array; // length = width * height * 4
}

export interface ArchiveEntryInfo {
  path: string;
  size: number;
  compressedSize: number;
  sha256: string;
}

export interface ArchiveEntryData {
  path: string;
  data: Uint8Array;
}

export interface SubtitleCue {
  startMs: number;
  endMs: number;
  text: string;
}

export interface ConvertJobOptions {
  targetFormat: string;
  stripMetadata?: boolean; // default true
  quality?: number; // 1..100, default 90
  maxDimension?: number; // optional image resize max width/height
  audioBitrateKbps?: number; // 64 | 128 | 192 | 256 | 320
  audioSampleRate?: number; // 22050 | 44100 | 48000
  videoResolution?: 'original' | '1080p' | '720p' | '480p';
  videoBitrateKbps?: number;
  muteAudio?: boolean;
  trimStartSec?: number;
  trimEndSec?: number;
  subtitleOffsetMs?: number;
  pdfRotateDegrees?: 0 | 90 | 180 | 270;
  pdfPageRange?: string; // e.g. "1-3" or "2,1"
}

export interface ConvertedOutput {
  filename: string;
  mimeType: string;
  bytes: Uint8Array;
  textPreview?: string;
  archiveEntries?: ArchiveEntryInfo[];
}

export function assertWithinMemoryGuard(byteLength: number, filename?: string): void {
  if (!Number.isFinite(byteLength) || byteLength < 0) {
    throw new Error('invalid file size');
  }
  if (byteLength > MAX_CONVERTER_FILE_BYTES) {
    const label = filename ? `${filename} ` : '';
    throw new Error(`${label}exceeds the 500 mb local memory guard`);
  }
}

const HASH_TARGETS = ['sha256', 'sha512', 'blake3', 'base64', 'hex'] as const;

const IMAGE_EXTS = new Set([
  'png',
  'jpg',
  'jpeg',
  'webp',
  'avif',
  'gif',
  'bmp',
  'svg',
  'ico',
  'heic',
  'heif',
  'tiff',
  'tif',
]);

const VIDEO_EXTS = new Set(['mp4', 'webm', 'mkv', 'mov', 'avi']);
const AUDIO_EXTS = new Set(['mp3', 'wav', 'ogg', 'opus', 'flac', 'm4a', 'aac']);
const DOCUMENT_EXTS = new Set(['md', 'markdown', 'html', 'htm', 'txt', 'docx']);
const DATA_EXTS = new Set(['json', 'yaml', 'yml', 'toml', 'csv', 'tsv', 'xml']);
const ARCHIVE_EXTS = new Set(['zip', 'tar', 'tgz', 'gz']);
const SUBTITLE_EXTS = new Set(['srt', 'vtt', 'ass', 'ssa']);

export function normalizeExtension(filename: string, mimeType = ''): string {
  const lower = filename.trim().toLowerCase();
  if (lower.endsWith('.tar.gz')) return 'tar.gz';
  const dot = lower.lastIndexOf('.');
  const ext = dot !== -1 ? lower.slice(dot + 1) : '';
  if (ext === 'jpeg') return 'jpg';
  if (ext === 'tif') return 'tiff';
  if (ext === 'yml') return 'yaml';
  if (ext === 'htm') return 'html';
  if (ext === 'markdown') return 'md';
  if (ext === 'ssa') return 'ass';
  if (ext) return ext;

  const mime = mimeType.toLowerCase();
  if (mime === 'image/jpeg') return 'jpg';
  if (mime.startsWith('image/')) return mime.slice(6).replace('+xml', '');
  if (mime === 'application/pdf') return 'pdf';
  if (mime === 'application/json') return 'json';
  if (mime === 'text/csv') return 'csv';
  if (mime === 'text/plain') return 'txt';
  if (mime === 'text/html') return 'html';
  if (mime === 'text/markdown') return 'md';
  if (mime === 'application/zip') return 'zip';
  return 'bin';
}

export function detectConverterInput(
  filename: string,
  mimeType = '',
  headerBytes?: Uint8Array
): DetectedFileKind {
  let ext = normalizeExtension(filename, mimeType);

  // Magic-byte sniffing fallback when extension is missing or generic
  if ((ext === 'bin' || !ext) && headerBytes && headerBytes.byteLength >= 4) {
    if (
      headerBytes[0] === 0x89 &&
      headerBytes[1] === 0x50 &&
      headerBytes[2] === 0x4e &&
      headerBytes[3] === 0x47
    ) {
      ext = 'png';
    } else if (headerBytes[0] === 0xff && headerBytes[1] === 0xd8 && headerBytes[2] === 0xff) {
      ext = 'jpg';
    } else if (
      headerBytes[0] === 0x47 &&
      headerBytes[1] === 0x49 &&
      headerBytes[2] === 0x46 &&
      headerBytes[3] === 0x38
    ) {
      ext = 'gif';
    } else if (headerBytes[0] === 0x42 && headerBytes[1] === 0x4d) {
      ext = 'bmp';
    } else if (
      headerBytes[0] === 0x25 &&
      headerBytes[1] === 0x50 &&
      headerBytes[2] === 0x44 &&
      headerBytes[3] === 0x46
    ) {
      ext = 'pdf';
    } else if (
      headerBytes[0] === 0x50 &&
      headerBytes[1] === 0x4b &&
      headerBytes[2] === 0x03 &&
      headerBytes[3] === 0x04
    ) {
      ext = 'zip';
    } else if (headerBytes[0] === 0x1f && headerBytes[1] === 0x8b) {
      ext = 'gz';
    }
  }

  if (IMAGE_EXTS.has(ext)) {
    return {
      extension: ext,
      category: 'image',
      mimeType: mimeType || `image/${ext === 'jpg' ? 'jpeg' : ext}`,
      label: `image (${ext})`,
      validTargets: ['webp', 'png', 'jpg', 'avif', 'gif', 'bmp', 'ico', 'pdf', ...HASH_TARGETS],
    };
  }

  if (ext === 'webm' && mimeType.toLowerCase().startsWith('audio/')) {
    return {
      extension: 'webm',
      category: 'audio',
      mimeType: 'audio/webm',
      label: 'audio (webm)',
      validTargets: ['mp3', 'wav', 'ogg', 'opus', 'flac', 'm4a', ...HASH_TARGETS],
    };
  }

  if (VIDEO_EXTS.has(ext)) {
    return {
      extension: ext,
      category: 'video',
      mimeType: mimeType || `video/${ext}`,
      label: `video (${ext})`,
      validTargets: [
        'mp4',
        'webm',
        'mkv',
        'gif',
        'webp',
        'mp3',
        'wav',
        'ogg',
        'opus',
        'flac',
        'm4a',
        ...HASH_TARGETS,
      ],
    };
  }

  if (AUDIO_EXTS.has(ext)) {
    return {
      extension: ext,
      category: 'audio',
      mimeType: mimeType || `audio/${ext}`,
      label: `audio (${ext})`,
      validTargets: ['mp3', 'wav', 'ogg', 'opus', 'flac', 'm4a', ...HASH_TARGETS],
    };
  }

  if (ext === 'pdf') {
    return {
      extension: 'pdf',
      category: 'pdf',
      mimeType: 'application/pdf',
      label: 'document (pdf)',
      validTargets: ['pdf', 'png', 'jpg', 'txt', ...HASH_TARGETS],
    };
  }

  if (DOCUMENT_EXTS.has(ext)) {
    const targets = ['html', 'md', 'txt', 'pdf', ...HASH_TARGETS];
    return {
      extension: ext,
      category: 'document',
      mimeType: mimeType || 'text/plain',
      label: `document (${ext})`,
      validTargets: targets,
    };
  }

  if (DATA_EXTS.has(ext)) {
    return {
      extension: ext,
      category: 'data',
      mimeType: mimeType || 'application/json',
      label: `data (${ext})`,
      validTargets: ['json', 'yaml', 'toml', 'csv', 'tsv', 'xml', ...HASH_TARGETS],
    };
  }

  if (ext === 'tar.gz' || ARCHIVE_EXTS.has(ext)) {
    return {
      extension: ext,
      category: 'archive',
      mimeType: mimeType || 'application/octet-stream',
      label: `archive (${ext})`,
      validTargets: ['zip', 'tar.gz', 'tar', 'json', ...HASH_TARGETS],
    };
  }

  if (SUBTITLE_EXTS.has(ext)) {
    return {
      extension: ext,
      category: 'subtitle',
      mimeType: 'text/plain',
      label: `subtitles (${ext})`,
      validTargets: ['srt', 'vtt', ...HASH_TARGETS],
    };
  }

  return {
    extension: ext || 'bin',
    category: 'hash',
    mimeType: mimeType || 'application/octet-stream',
    label: `binary (${ext || 'bin'})`,
    validTargets: [...HASH_TARGETS, 'zip', 'tar.gz'],
  };
}

export function getTargetMimeType(targetFormat: string): string {
  switch (targetFormat.toLowerCase()) {
    case 'png':
      return 'image/png';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'webp':
      return 'image/webp';
    case 'avif':
      return 'image/avif';
    case 'gif':
      return 'image/gif';
    case 'bmp':
      return 'image/bmp';
    case 'ico':
      return 'image/x-icon';
    case 'pdf':
      return 'application/pdf';
    case 'mp4':
      return 'video/mp4';
    case 'webm':
      return 'video/webm';
    case 'mkv':
      return 'video/x-matroska';
    case 'mp3':
      return 'audio/mpeg';
    case 'wav':
      return 'audio/wav';
    case 'ogg':
      return 'audio/ogg';
    case 'opus':
      return 'audio/opus';
    case 'flac':
      return 'audio/flac';
    case 'm4a':
      return 'audio/mp4';
    case 'html':
      return 'text/html';
    case 'md':
      return 'text/markdown';
    case 'txt':
      return 'text/plain';
    case 'json':
      return 'application/json';
    case 'yaml':
      return 'application/yaml';
    case 'toml':
      return 'application/toml';
    case 'csv':
      return 'text/csv';
    case 'tsv':
      return 'text/tab-separated-values';
    case 'xml':
      return 'application/xml';
    case 'zip':
      return 'application/zip';
    case 'tar':
      return 'application/x-tar';
    case 'tar.gz':
      return 'application/gzip';
    case 'srt':
      return 'application/x-subrip';
    case 'vtt':
      return 'text/vtt';
    default:
      return 'text/plain';
  }
}

export function buildOutputFilename(inputName: string, targetFormat: string): string {
  const base = inputName
    .replace(/\.tar\.gz$/i, '')
    .replace(/\.[^.]+$/, '') || 'converted';
  if (HASH_TARGETS.includes(targetFormat as (typeof HASH_TARGETS)[number])) {
    return `${base}.${targetFormat}.txt`;
  }
  return `${base}.${targetFormat}`;
}

/* ============================================================================
 * 1. IEEE 802.3 CRC32 & Stream Compression Helpers
 * ========================================================================== */

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.byteLength; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeU16LE(buf: Uint8Array, offset: number, val: number): void {
  buf[offset] = val & 0xff;
  buf[offset + 1] = (val >>> 8) & 0xff;
}

function writeU32LE(buf: Uint8Array, offset: number, val: number): void {
  buf[offset] = val & 0xff;
  buf[offset + 1] = (val >>> 8) & 0xff;
  buf[offset + 2] = (val >>> 16) & 0xff;
  buf[offset + 3] = (val >>> 24) & 0xff;
}

function writeU32BE(buf: Uint8Array, offset: number, val: number): void {
  buf[offset] = (val >>> 24) & 0xff;
  buf[offset + 1] = (val >>> 16) & 0xff;
  buf[offset + 2] = (val >>> 8) & 0xff;
  buf[offset + 3] = val & 0xff;
}

function readU16LE(buf: Uint8Array, offset: number): number {
  return buf[offset] | (buf[offset + 1] << 8);
}

function readU16BE(buf: Uint8Array, offset: number): number {
  return (buf[offset] << 8) | buf[offset + 1];
}

function readU32LE(buf: Uint8Array, offset: number): number {
  return (
    (buf[offset] |
      (buf[offset + 1] << 8) |
      (buf[offset + 2] << 16) |
      (buf[offset + 3] << 24)) >>>
    0
  );
}

function readU32BE(buf: Uint8Array, offset: number): number {
  return (
    ((buf[offset] << 24) |
      (buf[offset + 1] << 16) |
      (buf[offset + 2] << 8) |
      buf[offset + 3]) >>>
    0
  );
}

export async function compressStreamBytes(
  input: Uint8Array,
  format: 'gzip' | 'deflate' | 'deflate-raw'
): Promise<Uint8Array> {
  const cs = new CompressionStream(format);
  const readPromise = new Response(cs.readable).arrayBuffer();
  const writer = cs.writable.getWriter();
  await writer.write(input as unknown as BufferSource);
  await writer.close();
  return new Uint8Array(await readPromise);
}

export async function decompressStreamBytes(
  input: Uint8Array,
  format: 'gzip' | 'deflate' | 'deflate-raw'
): Promise<Uint8Array> {
  const ds = new DecompressionStream(format);
  const readPromise = new Response(ds.readable).arrayBuffer();
  const writer = ds.writable.getWriter();
  await writer.write(input as unknown as BufferSource);
  await writer.close();
  return new Uint8Array(await readPromise);
}

/* ============================================================================
 * 2. Metadata Stripping (JPEG, PNG, WebP, PDF)
 * ========================================================================== */

/**
 * Losslessly strips EXIF (APP1), ICC/XMP/IPTC (APP2..APP15), and Comment (COM)
 * segments from a JPEG bitstream while preserving JFIF (APP0), quant tables,
 * Huffman tables, and the compressed image scan.
 */
export function stripJpegMetadata(jpegBytes: Uint8Array): Uint8Array {
  if (jpegBytes.byteLength < 4 || jpegBytes[0] !== 0xff || jpegBytes[1] !== 0xd8) {
    throw new Error('invalid jpeg header');
  }
  const chunks: Uint8Array[] = [jpegBytes.subarray(0, 2)];
  let offset = 2;

  while (offset < jpegBytes.byteLength) {
    if (jpegBytes[offset] !== 0xff) {
      chunks.push(jpegBytes.subarray(offset));
      break;
    }
    while (offset < jpegBytes.byteLength && jpegBytes[offset] === 0xff) {
      offset++;
    }
    if (offset >= jpegBytes.byteLength) break;
    const marker = jpegBytes[offset];
    offset++;

    // EOI or standalone markers
    if (marker === 0xd9) {
      chunks.push(new Uint8Array([0xff, 0xd9]));
      break;
    }
    if (marker === 0x00 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      chunks.push(new Uint8Array([0xff, marker]));
      continue;
    }
    // SOS: rest of stream until EOI is image scan data
    if (marker === 0xda) {
      chunks.push(new Uint8Array([0xff, 0xda]));
      chunks.push(jpegBytes.subarray(offset));
      break;
    }

    if (offset + 2 > jpegBytes.byteLength) {
      break;
    }
    const segLen = readU16BE(jpegBytes, offset);
    if (segLen < 2 || offset + segLen > jpegBytes.byteLength) {
      chunks.push(new Uint8Array([0xff, marker]));
      chunks.push(jpegBytes.subarray(offset));
      break;
    }

    // APP1..APP15 (0xE1..0xEF) and COM (0xFE) contain EXIF, GPS, XMP, IPTC, author comments
    const isMetadataSegment = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
    if (!isMetadataSegment) {
      const seg = new Uint8Array(2 + segLen);
      seg[0] = 0xff;
      seg[1] = marker;
      seg.set(jpegBytes.subarray(offset, offset + segLen), 2);
      chunks.push(seg);
    }
    offset += segLen;
  }

  return concatUint8Arrays(...chunks);
}

const PNG_SIG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PNG_STRIP_CHUNKS = new Set(['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME', 'pHYs']);

/**
 * Strips EXIF, text, author, and timestamp chunks from a PNG file.
 */
export function stripPngMetadata(pngBytes: Uint8Array): Uint8Array {
  if (pngBytes.byteLength < 8) {
    throw new Error('invalid png header');
  }
  for (let i = 0; i < 8; i++) {
    if (pngBytes[i] !== PNG_SIG[i]) {
      throw new Error('invalid png signature');
    }
  }

  const kept: Uint8Array[] = [PNG_SIG];
  let offset = 8;
  while (offset + 12 <= pngBytes.byteLength) {
    const len = readU32BE(pngBytes, offset);
    const type = String.fromCharCode(
      pngBytes[offset + 4],
      pngBytes[offset + 5],
      pngBytes[offset + 6],
      pngBytes[offset + 7]
    );
    const totalChunkBytes = 12 + len;
    if (offset + totalChunkBytes > pngBytes.byteLength) break;

    if (!PNG_STRIP_CHUNKS.has(type)) {
      kept.push(pngBytes.subarray(offset, offset + totalChunkBytes));
    }
    offset += totalChunkBytes;
    if (type === 'IEND') break;
  }
  return concatUint8Arrays(...kept);
}

/**
 * Strips EXIF and XMP chunks from a RIFF WEBP container.
 */
export function stripWebpMetadata(webpBytes: Uint8Array): Uint8Array {
  if (
    webpBytes.byteLength < 12 ||
    String.fromCharCode(webpBytes[0], webpBytes[1], webpBytes[2], webpBytes[3]) !== 'RIFF' ||
    String.fromCharCode(webpBytes[8], webpBytes[9], webpBytes[10], webpBytes[11]) !== 'WEBP'
  ) {
    throw new Error('invalid webp riff header');
  }

  const chunks: Uint8Array[] = [];
  let offset = 12;
  while (offset + 8 <= webpBytes.byteLength) {
    const fourcc = String.fromCharCode(
      webpBytes[offset],
      webpBytes[offset + 1],
      webpBytes[offset + 2],
      webpBytes[offset + 3]
    );
    const chunkLen = readU32LE(webpBytes, offset + 4);
    const paddedLen = chunkLen + (chunkLen & 1);
    if (offset + 8 + paddedLen > webpBytes.byteLength) break;

    if (fourcc !== 'EXIF' && fourcc !== 'XMP ') {
      const copy = webpBytes.slice(offset, offset + 8 + paddedLen);
      if (fourcc === 'VP8X' && copy.byteLength >= 18) {
        // Clear bit 3 (EXIF) and bit 2 (XMP) in VP8X flags byte
        copy[8] &= ~(0x08 | 0x04);
      }
      chunks.push(copy);
    }
    offset += 8 + paddedLen;
  }

  const body = concatUint8Arrays(...chunks);
  const out = new Uint8Array(12 + body.byteLength);
  out.set([0x52, 0x49, 0x46, 0x46], 0); // RIFF
  writeU32LE(out, 4, 4 + body.byteLength);
  out.set([0x57, 0x45, 0x42, 0x50], 8); // WEBP
  out.set(body, 12);
  return out;
}

/* ============================================================================
 * 3. Pure-TS Image Codecs (PNG, BMP, GIF89a, Multi-Size ICO, TIFF, Animated WebP)
 * ========================================================================== */

function makePngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.byteLength);
  writeU32BE(out, 0, data.byteLength);
  for (let i = 0; i < 4; i++) {
    out[4 + i] = type.charCodeAt(i);
  }
  out.set(data, 8);
  const crcVal = crc32(out.subarray(4, 8 + data.byteLength));
  writeU32BE(out, 8 + data.byteLength, crcVal);
  return out;
}

export async function encodePngRgba(image: RgbaImage): Promise<Uint8Array> {
  const { width, height, data } = image;
  if (width <= 0 || height <= 0 || data.byteLength < width * height * 4) {
    throw new Error('invalid rgba dimensions for png encoding');
  }

  const ihdr = new Uint8Array(13);
  writeU32BE(ihdr, 0, width);
  writeU32BE(ihdr, 4, height);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = 6; // RGBA color type
  ihdr[10] = 0; // deflate compression
  ihdr[11] = 0; // adaptive filter
  ihdr[12] = 0; // no interlace

  const rowStride = width * 4;
  const rawScanlines = new Uint8Array((rowStride + 1) * height);
  for (let y = 0; y < height; y++) {
    const dstOffset = y * (rowStride + 1);
    rawScanlines[dstOffset] = 0; // Filter type 0 (None)
    const srcOffset = y * rowStride;
    rawScanlines.set(data.subarray(srcOffset, srcOffset + rowStride), dstOffset + 1);
  }

  const compressedIdat = await compressStreamBytes(rawScanlines, 'deflate');
  return concatUint8Arrays(
    PNG_SIG,
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', compressedIdat),
    makePngChunk('IEND', new Uint8Array(0))
  );
}

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

export async function decodePngToRgba(pngBytes: Uint8Array): Promise<RgbaImage> {
  if (pngBytes.byteLength < 8) {
    throw new Error('truncated png file');
  }
  for (let i = 0; i < 8; i++) {
    if (pngBytes[i] !== PNG_SIG[i]) {
      throw new Error('invalid png magic bytes');
    }
  }

  let width = 0;
  let height = 0;
  let bitDepth = 8;
  let colorType = 6;
  let palette: Uint8Array | null = null;
  let trns: Uint8Array | null = null;
  const idatParts: Uint8Array[] = [];

  let offset = 8;
  while (offset + 12 <= pngBytes.byteLength) {
    const len = readU32BE(pngBytes, offset);
    const type = String.fromCharCode(
      pngBytes[offset + 4],
      pngBytes[offset + 5],
      pngBytes[offset + 6],
      pngBytes[offset + 7]
    );
    const chunkData = pngBytes.subarray(offset + 8, offset + 8 + len);
    if (type === 'IHDR') {
      width = readU32BE(chunkData, 0);
      height = readU32BE(chunkData, 4);
      bitDepth = chunkData[8];
      colorType = chunkData[9];
    } else if (type === 'PLTE') {
      palette = chunkData;
    } else if (type === 'tRNS') {
      trns = chunkData;
    } else if (type === 'IDAT') {
      idatParts.push(chunkData);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + len;
  }

  if (width <= 0 || height <= 0 || idatParts.length === 0) {
    throw new Error('invalid png ihdr or missing idat');
  }

  const compressed = concatUint8Arrays(...idatParts);
  const inflated = await decompressStreamBytes(compressed, 'deflate');

  const channels =
    colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : 1;
  const bytesPerPixel = Math.max(1, Math.ceil((channels * bitDepth) / 8));
  const stride = Math.ceil((width * channels * bitDepth) / 8);

  const unfiltered = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const filterType = inflated[y * (stride + 1)];
    const rowIn = inflated.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const rowOutOffset = y * stride;
    const prevRowOffset = (y - 1) * stride;

    for (let x = 0; x < stride; x++) {
      const raw = rowIn[x] || 0;
      const a = x >= bytesPerPixel ? unfiltered[rowOutOffset + x - bytesPerPixel] : 0;
      const b = y > 0 ? unfiltered[prevRowOffset + x] : 0;
      const c =
        y > 0 && x >= bytesPerPixel
          ? unfiltered[prevRowOffset + x - bytesPerPixel]
          : 0;

      let recon = raw;
      if (filterType === 1) recon = (raw + a) & 0xff;
      else if (filterType === 2) recon = (raw + b) & 0xff;
      else if (filterType === 3) recon = (raw + ((a + b) >>> 1)) & 0xff;
      else if (filterType === 4) recon = (raw + paethPredictor(a, b, c)) & 0xff;
      unfiltered[rowOutOffset + x] = recon;
    }
  }

  const rgba = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const rowOffset = y * stride;
    for (let x = 0; x < width; x++) {
      const dst = (y * width + x) * 4;
      if (colorType === 6) {
        const src = rowOffset + x * 4;
        rgba[dst] = unfiltered[src];
        rgba[dst + 1] = unfiltered[src + 1];
        rgba[dst + 2] = unfiltered[src + 2];
        rgba[dst + 3] = unfiltered[src + 3];
      } else if (colorType === 2) {
        const src = rowOffset + x * 3;
        rgba[dst] = unfiltered[src];
        rgba[dst + 1] = unfiltered[src + 1];
        rgba[dst + 2] = unfiltered[src + 2];
        rgba[dst + 3] = 255;
      } else if (colorType === 0) {
        const v = unfiltered[rowOffset + x];
        rgba[dst] = v;
        rgba[dst + 1] = v;
        rgba[dst + 2] = v;
        rgba[dst + 3] = 255;
      } else if (colorType === 4) {
        const src = rowOffset + x * 2;
        const v = unfiltered[src];
        rgba[dst] = v;
        rgba[dst + 1] = v;
        rgba[dst + 2] = v;
        rgba[dst + 3] = unfiltered[src + 1];
      } else if (colorType === 3 && palette) {
        const idx = unfiltered[rowOffset + x];
        rgba[dst] = palette[idx * 3] || 0;
        rgba[dst + 1] = palette[idx * 3 + 1] || 0;
        rgba[dst + 2] = palette[idx * 3 + 2] || 0;
        rgba[dst + 3] = trns && idx < trns.byteLength ? trns[idx] : 255;
      }
    }
  }

  return { width, height, data: rgba };
}

export function encodeBmpRgba(image: RgbaImage): Uint8Array {
  const { width, height, data } = image;
  const pixelBytes = width * height * 4;
  const fileSize = 54 + pixelBytes;
  const out = new Uint8Array(fileSize);

  // BITMAPFILEHEADER (14 bytes)
  out[0] = 0x42; // 'B'
  out[1] = 0x4d; // 'M'
  writeU32LE(out, 2, fileSize);
  writeU32LE(out, 10, 54);

  // BITMAPINFOHEADER (40 bytes)
  writeU32LE(out, 14, 40);
  writeU32LE(out, 18, width);
  writeU32LE(out, 22, height); // bottom-up positive height
  writeU16LE(out, 26, 1); // planes
  writeU16LE(out, 28, 32); // 32-bit BGRA
  writeU32LE(out, 30, 0); // BI_RGB
  writeU32LE(out, 34, pixelBytes);
  writeU32LE(out, 38, 2835); // 72 DPI
  writeU32LE(out, 42, 2835);

  let dst = 54;
  for (let y = height - 1; y >= 0; y--) {
    for (let x = 0; x < width; x++) {
      const src = (y * width + x) * 4;
      out[dst] = data[src + 2]; // B
      out[dst + 1] = data[src + 1]; // G
      out[dst + 2] = data[src]; // R
      out[dst + 3] = data[src + 3]; // A
      dst += 4;
    }
  }
  return out;
}

export function decodeBmpToRgba(bmpBytes: Uint8Array): RgbaImage {
  if (bmpBytes.byteLength < 54 || bmpBytes[0] !== 0x42 || bmpBytes[1] !== 0x4d) {
    throw new Error('invalid bmp header');
  }
  const dataOffset = readU32LE(bmpBytes, 10);
  const width = readU32LE(bmpBytes, 18);
  const rawHeight = readU32LE(bmpBytes, 22) | 0;
  const topDown = rawHeight < 0;
  const height = Math.abs(rawHeight);
  const bpp = readU16LE(bmpBytes, 28);

  if (width <= 0 || height <= 0 || (bpp !== 24 && bpp !== 32)) {
    throw new Error(`unsupported bmp format (${bpp} bpp)`);
  }

  const bytesPerPixel = bpp / 8;
  const rowStride = Math.floor((width * bytesPerPixel + 3) / 4) * 4;
  const rgba = new Uint8Array(width * height * 4);

  for (let y = 0; y < height; y++) {
    const srcRow = topDown ? y : height - 1 - y;
    const rowStart = dataOffset + srcRow * rowStride;
    for (let x = 0; x < width; x++) {
      const src = rowStart + x * bytesPerPixel;
      const dst = (y * width + x) * 4;
      rgba[dst] = bmpBytes[src + 2] || 0;
      rgba[dst + 1] = bmpBytes[src + 1] || 0;
      rgba[dst + 2] = bmpBytes[src] || 0;
      rgba[dst + 3] = bpp === 32 ? bmpBytes[src + 3] : 255;
    }
  }

  return { width, height, data: rgba };
}

export function resizeRgbaImage(
  image: RgbaImage,
  targetWidth: number,
  targetHeight: number
): RgbaImage {
  const w = Math.max(1, Math.round(targetWidth));
  const h = Math.max(1, Math.round(targetHeight));
  if (w === image.width && h === image.height) {
    return image;
  }
  const out = new Uint8Array(w * h * 4);
  const xRatio = image.width / w;
  const yRatio = image.height / h;

  for (let y = 0; y < h; y++) {
    const sy = Math.min(image.height - 1, Math.floor((y + 0.5) * yRatio));
    for (let x = 0; x < w; x++) {
      const sx = Math.min(image.width - 1, Math.floor((x + 0.5) * xRatio));
      const src = (sy * image.width + sx) * 4;
      const dst = (y * w + x) * 4;
      out[dst] = image.data[src];
      out[dst + 1] = image.data[src + 1];
      out[dst + 2] = image.data[src + 2];
      out[dst + 3] = image.data[src + 3];
    }
  }
  return { width: w, height: h, data: out };
}

/**
 * Encodes a single or multi-frame GIF89a (LZW compressed, 256-color quantized palette).
 */
export function encodeGifRgba(
  frames: (RgbaImage & { delayMs?: number })[],
  loopCount = 0
): Uint8Array {
  if (frames.length === 0) {
    throw new Error('at least one frame required for gif encoding');
  }
  const width = frames[0].width;
  const height = frames[0].height;
  const parts: Uint8Array[] = [];

  // Header "GIF89a" + Logical Screen Descriptor (no global color table; each frame uses local 256-color table)
  const header = new Uint8Array(13);
  header.set([0x47, 0x49, 0x46, 0x38, 0x39, 0x61], 0);
  writeU16LE(header, 6, width);
  writeU16LE(header, 8, height);
  header[10] = 0x70; // 8-bit color resolution, no GCT
  header[11] = 0;
  header[12] = 0;
  parts.push(header);

  if (frames.length > 1) {
    // Netscape 2.0 loop extension
    const netscape = new Uint8Array([
      0x21,
      0xff,
      0x0b,
      0x4e,
      0x45,
      0x54,
      0x53,
      0x43,
      0x41,
      0x50,
      0x45,
      0x32,
      0x2e,
      0x30,
      0x03,
      0x01,
      loopCount & 0xff,
      (loopCount >>> 8) & 0xff,
      0x00,
    ]);
    parts.push(netscape);
  }

  for (const frame of frames) {
    const normFrame =
      frame.width === width && frame.height === height
        ? frame
        : resizeRgbaImage(frame, width, height);

    // Build 3-3-2 RGB quantized 256-color palette (index 255 reserved for transparency)
    const palette = new Uint8Array(256 * 3);
    for (let idx = 0; idx < 255; idx++) {
      const r3 = (idx >>> 5) & 0x07;
      const g3 = (idx >>> 2) & 0x07;
      const b2 = idx & 0x03;
      palette[idx * 3] = Math.round((r3 * 255) / 7);
      palette[idx * 3 + 1] = Math.round((g3 * 255) / 7);
      palette[idx * 3 + 2] = Math.round((b2 * 255) / 3);
    }

    const pixelCount = width * height;
    const indices = new Uint8Array(pixelCount);
    let hasTransparency = false;
    for (let i = 0; i < pixelCount; i++) {
      const r = normFrame.data[i * 4];
      const g = normFrame.data[i * 4 + 1];
      const b = normFrame.data[i * 4 + 2];
      const a = normFrame.data[i * 4 + 3];
      if (a < 128) {
        indices[i] = 255;
        hasTransparency = true;
      } else {
        const r3 = (r * 7 + 127) >>> 8;
        const g3 = (g * 7 + 127) >>> 8;
        const b2 = (b * 3 + 127) >>> 8;
        let code = (r3 << 5) | (g3 << 2) | b2;
        if (code === 255) code = 254;
        indices[i] = code;
      }
    }

    // Graphic Control Extension
    const delayCs = Math.max(2, Math.round((frame.delayMs ?? 100) / 10));
    const gce = new Uint8Array([
      0x21,
      0xf9,
      0x04,
      hasTransparency ? 0x05 : 0x04,
      delayCs & 0xff,
      (delayCs >>> 8) & 0xff,
      hasTransparency ? 255 : 0,
      0x00,
    ]);
    parts.push(gce);

    // Image Descriptor with Local Color Table (256 entries -> size flag 7 -> 0x87)
    const imgDesc = new Uint8Array(10);
    imgDesc[0] = 0x2c;
    writeU16LE(imgDesc, 1, 0);
    writeU16LE(imgDesc, 3, 0);
    writeU16LE(imgDesc, 5, width);
    writeU16LE(imgDesc, 7, height);
    imgDesc[9] = 0x87;
    parts.push(imgDesc);
    parts.push(palette);

    // LZW compress indices with minCodeSize = 8
    const lzwBlocks = lzwEncodeGifIndices(indices, 8);
    parts.push(lzwBlocks);
  }

  // Trailer 0x3B
  parts.push(new Uint8Array([0x3b]));
  return concatUint8Arrays(...parts);
}

function lzwEncodeGifIndices(indices: Uint8Array, minCodeSize = 8): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  let nextCode = eoiCode + 1;
  let codeSize = minCodeSize + 1;

  const bytesOut: number[] = [];
  let bitBuffer = 0;
  let bitCount = 0;

  const emitCode = (code: number) => {
    bitBuffer |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      bytesOut.push(bitBuffer & 0xff);
      bitBuffer >>>= 8;
      bitCount -= 8;
    }
  };

  let table = new Map<number, number>();
  emitCode(clearCode);

  if (indices.byteLength > 0) {
    let prefix = indices[0];
    for (let i = 1; i < indices.byteLength; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      const found = table.get(key);
      if (found !== undefined) {
        prefix = found;
      } else {
        emitCode(prefix);
        if (nextCode < 4096) {
          table.set(key, nextCode);
          nextCode++;
          if (nextCode > 1 << codeSize && codeSize < 12) {
            codeSize++;
          }
        } else {
          emitCode(clearCode);
          table = new Map<number, number>();
          nextCode = eoiCode + 1;
          codeSize = minCodeSize + 1;
        }
        prefix = k;
      }
    }
    emitCode(prefix);
  }

  emitCode(eoiCode);
  if (bitCount > 0) {
    bytesOut.push(bitBuffer & 0xff);
  }

  // Pack into 255-byte sub-blocks
  const subBlocks: number[] = [minCodeSize];
  let pos = 0;
  while (pos < bytesOut.length) {
    const chunkLen = Math.min(255, bytesOut.length - pos);
    subBlocks.push(chunkLen);
    for (let j = 0; j < chunkLen; j++) {
      subBlocks.push(bytesOut[pos + j]);
    }
    pos += chunkLen;
  }
  subBlocks.push(0x00); // Block terminator
  return new Uint8Array(subBlocks);
}

export function decodeGifToRgba(gifBytes: Uint8Array): RgbaImage {
  if (
    gifBytes.byteLength < 13 ||
    gifBytes[0] !== 0x47 ||
    gifBytes[1] !== 0x49 ||
    gifBytes[2] !== 0x46
  ) {
    throw new Error('invalid gif header');
  }
  const width = readU16LE(gifBytes, 6);
  const height = readU16LE(gifBytes, 8);
  const packed = gifBytes[10];
  const hasGct = (packed & 0x80) !== 0;
  const gctSize = 1 << ((packed & 0x07) + 1);

  let offset = 13;
  let globalPalette: Uint8Array | null = null;
  if (hasGct) {
    globalPalette = gifBytes.subarray(offset, offset + gctSize * 3);
    offset += gctSize * 3;
  }

  let transparentIndex = -1;

  while (offset < gifBytes.byteLength) {
    const introducer = gifBytes[offset++];
    if (introducer === 0x3b) break; // Trailer

    if (introducer === 0x21) {
      const label = gifBytes[offset++];
      if (label === 0xf9) {
        const blockSize = gifBytes[offset++];
        const gceFlags = gifBytes[offset];
        if (gceFlags & 0x01) {
          transparentIndex = gifBytes[offset + 3];
        }
        offset += blockSize + 1;
      } else {
        while (offset < gifBytes.byteLength) {
          const subLen = gifBytes[offset++];
          if (subLen === 0) break;
          offset += subLen;
        }
      }
      continue;
    }

    if (introducer === 0x2c) {
      const imgW = readU16LE(gifBytes, offset + 4);
      const imgH = readU16LE(gifBytes, offset + 6);
      const imgPacked = gifBytes[offset + 8];
      offset += 9;

      let palette = globalPalette;
      if (imgPacked & 0x80) {
        const lctSize = 1 << ((imgPacked & 0x07) + 1);
        palette = gifBytes.subarray(offset, offset + lctSize * 3);
        offset += lctSize * 3;
      }

      const minCodeSize = gifBytes[offset++];
      const subBlockParts: Uint8Array[] = [];
      while (offset < gifBytes.byteLength) {
        const subLen = gifBytes[offset++];
        if (subLen === 0) break;
        subBlockParts.push(gifBytes.subarray(offset, offset + subLen));
        offset += subLen;
      }

      const lzwStream = concatUint8Arrays(...subBlockParts);
      const indices = lzwDecodeGifIndices(lzwStream, minCodeSize, imgW * imgH);
      const rgba = new Uint8Array(imgW * imgH * 4);

      for (let i = 0; i < imgW * imgH; i++) {
        const idx = indices[i] || 0;
        const dst = i * 4;
        if (idx === transparentIndex) {
          rgba[dst] = 0;
          rgba[dst + 1] = 0;
          rgba[dst + 2] = 0;
          rgba[dst + 3] = 0;
        } else if (palette) {
          rgba[dst] = palette[idx * 3] || 0;
          rgba[dst + 1] = palette[idx * 3 + 1] || 0;
          rgba[dst + 2] = palette[idx * 3 + 2] || 0;
          rgba[dst + 3] = 255;
        }
      }
      return { width: imgW || width, height: imgH || height, data: rgba };
    }
  }

  throw new Error('no image frame found in gif');
}

function lzwDecodeGifIndices(
  stream: Uint8Array,
  minCodeSize: number,
  expectedPixels: number
): Uint8Array {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;

  const out = new Uint8Array(expectedPixels);
  let outPos = 0;

  let dict: number[][] = [];
  const resetDict = () => {
    dict = [];
    for (let i = 0; i < clearCode; i++) {
      dict[i] = [i];
    }
    dict[clearCode] = [];
    dict[eoiCode] = [];
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };
  resetDict();

  let bitPos = 0;
  const totalBits = stream.byteLength * 8;
  const readCode = (): number | null => {
    if (bitPos + codeSize > totalBits) return null;
    let code = 0;
    for (let i = 0; i < codeSize; i++) {
      const bIdx = (bitPos + i) >>> 3;
      const bShift = (bitPos + i) & 7;
      if ((stream[bIdx] >>> bShift) & 1) {
        code |= 1 << i;
      }
    }
    bitPos += codeSize;
    return code;
  };

  let prevSeq: number[] | null = null;
  while (outPos < expectedPixels) {
    const code = readCode();
    if (code === null || code === eoiCode) break;
    if (code === clearCode) {
      resetDict();
      prevSeq = null;
      continue;
    }

    let entry: number[];
    if (code < nextCode && dict[code]) {
      entry = dict[code];
    } else if (code === nextCode && prevSeq) {
      entry = [...prevSeq, prevSeq[0]];
    } else {
      break;
    }

    for (let i = 0; i < entry.length && outPos < expectedPixels; i++) {
      out[outPos++] = entry[i];
    }

    if (prevSeq && nextCode < 4096) {
      dict[nextCode++] = [...prevSeq, entry[0]];
      if (nextCode === 1 << codeSize && codeSize < 12) {
        codeSize++;
      }
    }
    prevSeq = entry;
  }

  return out;
}

/**
 * Encodes a multi-size Windows .ICO container (16x16, 32x32, 48x48) containing PNG payloads.
 */
export async function encodeIcoMultiSize(
  image: RgbaImage,
  sizes: number[] = [16, 32, 48]
): Promise<Uint8Array> {
  const pngPayloads: { size: number; bytes: Uint8Array }[] = [];
  for (const s of sizes) {
    const resized = resizeRgbaImage(image, s, s);
    const pngBytes = await encodePngRgba(resized);
    pngPayloads.push({ size: s, bytes: pngBytes });
  }

  const count = pngPayloads.length;
  const dirSize = 6 + count * 16;
  const header = new Uint8Array(dirSize);
  writeU16LE(header, 0, 0); // reserved
  writeU16LE(header, 2, 1); // type 1 = ICO
  writeU16LE(header, 4, count);

  let dataOffset = dirSize;
  for (let i = 0; i < count; i++) {
    const { size, bytes } = pngPayloads[i];
    const entryOffset = 6 + i * 16;
    header[entryOffset] = size >= 256 ? 0 : size;
    header[entryOffset + 1] = size >= 256 ? 0 : size;
    header[entryOffset + 2] = 0; // palette count
    header[entryOffset + 3] = 0; // reserved
    writeU16LE(header, entryOffset + 4, 1); // color planes
    writeU16LE(header, entryOffset + 6, 32); // 32 bpp
    writeU32LE(header, entryOffset + 8, bytes.byteLength);
    writeU32LE(header, entryOffset + 12, dataOffset);
    dataOffset += bytes.byteLength;
  }

  return concatUint8Arrays(header, ...pngPayloads.map((p) => p.bytes));
}

export async function decodeIcoToRgba(icoBytes: Uint8Array): Promise<RgbaImage> {
  if (
    icoBytes.byteLength < 22 ||
    readU16LE(icoBytes, 0) !== 0 ||
    readU16LE(icoBytes, 2) !== 1
  ) {
    throw new Error('invalid ico header');
  }
  const count = readU16LE(icoBytes, 4);
  if (count <= 0) {
    throw new Error('empty ico directory');
  }

  let bestIdx = 0;
  let bestSize = 0;
  for (let i = 0; i < count; i++) {
    const off = 6 + i * 16;
    if (off + 16 > icoBytes.byteLength) break;
    const w = icoBytes[off] || 256;
    if (w >= bestSize) {
      bestSize = w;
      bestIdx = i;
    }
  }

  const entryOff = 6 + bestIdx * 16;
  const payloadLen = readU32LE(icoBytes, entryOff + 8);
  const payloadOff = readU32LE(icoBytes, entryOff + 12);
  const payload = icoBytes.subarray(payloadOff, payloadOff + payloadLen);

  if (
    payload.byteLength >= 8 &&
    payload[0] === 0x89 &&
    payload[1] === 0x50 &&
    payload[2] === 0x4e &&
    payload[3] === 0x47
  ) {
    return decodePngToRgba(payload);
  }
  throw new Error('ico entry is not a png payload');
}

/**
 * Decodes baseline uncompressed or PackBits TIFF (little-endian II* or big-endian MM*) to RGBA.
 */
export function decodeTiffToRgba(tiffBytes: Uint8Array): RgbaImage {
  if (tiffBytes.byteLength < 8) {
    throw new Error('truncated tiff header');
  }
  const littleEndian = tiffBytes[0] === 0x49 && tiffBytes[1] === 0x49;
  const bigEndian = tiffBytes[0] === 0x4d && tiffBytes[1] === 0x4d;
  if (!littleEndian && !bigEndian) {
    throw new Error('invalid tiff byte-order mark');
  }

  const r16 = (off: number) =>
    littleEndian ? readU16LE(tiffBytes, off) : readU16BE(tiffBytes, off);
  const r32 = (off: number) =>
    littleEndian ? readU32LE(tiffBytes, off) : readU32BE(tiffBytes, off);

  if (r16(2) !== 42) {
    throw new Error('invalid tiff magic number 42');
  }
  const ifdOffset = r32(4);
  if (ifdOffset + 2 > tiffBytes.byteLength) {
    throw new Error('invalid tiff ifd offset');
  }

  const numEntries = r16(ifdOffset);
  let width = 0;
  let height = 0;
  let compression = 1;
  let samplesPerPixel = 3;
  let stripOffsets: number[] = [];
  let stripByteCounts: number[] = [];

  const readTagValues = (fieldType: number, count: number, valOffsetField: number): number[] => {
    const typeSize = fieldType === 3 ? 2 : fieldType === 4 ? 4 : 1;
    const totalBytes = typeSize * count;
    const dataPos = totalBytes <= 4 ? valOffsetField : r32(valOffsetField);
    const vals: number[] = [];
    for (let i = 0; i < count; i++) {
      const p = dataPos + i * typeSize;
      if (fieldType === 3) vals.push(r16(p));
      else if (fieldType === 4) vals.push(r32(p));
      else vals.push(tiffBytes[p] || 0);
    }
    return vals;
  };

  for (let i = 0; i < numEntries; i++) {
    const entryPos = ifdOffset + 2 + i * 12;
    if (entryPos + 12 > tiffBytes.byteLength) break;
    const tag = r16(entryPos);
    const fieldType = r16(entryPos + 2);
    const count = r32(entryPos + 4);
    const valPos = entryPos + 8;

    const vals = readTagValues(fieldType, count, valPos);
    if (tag === 256) width = vals[0] || 0;
    else if (tag === 257) height = vals[0] || 0;
    else if (tag === 259) compression = vals[0] || 1;
    else if (tag === 273) stripOffsets = vals;
    else if (tag === 277) samplesPerPixel = vals[0] || 3;
    else if (tag === 279) stripByteCounts = vals;
  }

  if (width <= 0 || height <= 0 || stripOffsets.length === 0) {
    throw new Error('incomplete tiff image tags');
  }
  if (compression !== 1 && compression !== 32773) {
    throw new Error(`unsupported tiff compression (${compression})`);
  }

  const rawChunks: Uint8Array[] = [];
  for (let i = 0; i < stripOffsets.length; i++) {
    const off = stripOffsets[i];
    const len = stripByteCounts[i] ?? tiffBytes.byteLength - off;
    const slice = tiffBytes.subarray(off, off + len);
    if (compression === 32773) {
      // PackBits RLE decode
      const out: number[] = [];
      let p = 0;
      while (p < slice.byteLength) {
        const n = (slice[p++] << 24) >> 24;
        if (n >= 0) {
          const count = n + 1;
          for (let k = 0; k < count && p < slice.byteLength; k++) {
            out.push(slice[p++]);
          }
        } else if (n !== -128) {
          const count = 1 - n;
          const b = slice[p++] || 0;
          for (let k = 0; k < count; k++) {
            out.push(b);
          }
        }
      }
      rawChunks.push(new Uint8Array(out));
    } else {
      rawChunks.push(slice);
    }
  }

  const raw = concatUint8Arrays(...rawChunks);
  const pixelCount = width * height;
  const rgba = new Uint8Array(pixelCount * 4);
  for (let i = 0; i < pixelCount; i++) {
    const dst = i * 4;
    if (samplesPerPixel >= 4) {
      const src = i * samplesPerPixel;
      rgba[dst] = raw[src] || 0;
      rgba[dst + 1] = raw[src + 1] || 0;
      rgba[dst + 2] = raw[src + 2] || 0;
      rgba[dst + 3] = raw[src + 3] ?? 255;
    } else if (samplesPerPixel === 3) {
      const src = i * 3;
      rgba[dst] = raw[src] || 0;
      rgba[dst + 1] = raw[src + 1] || 0;
      rgba[dst + 2] = raw[src + 2] || 0;
      rgba[dst + 3] = 255;
    } else {
      const v = raw[i] || 0;
      rgba[dst] = v;
      rgba[dst + 1] = v;
      rgba[dst + 2] = v;
      rgba[dst + 3] = 255;
    }
  }
  return { width, height, data: rgba };
}

/**
 * Builds an animated WebP (RIFF WEBP with VP8X + ANIM + ANMF chunks) from single-frame WebP images.
 */
export function encodeAnimatedWebp(
  frames: { webpBytes: Uint8Array; durationMs: number }[],
  width: number,
  height: number,
  loopCount = 0
): Uint8Array {
  if (frames.length === 0) {
    throw new Error('at least one webp frame required');
  }

  // Extract inner VP8 / VP8L / ALPH chunks from each single-frame WebP
  const anmfChunks: Uint8Array[] = [];
  for (const frame of frames) {
    const wb = frame.webpBytes;
    if (wb.byteLength < 20) {
      throw new Error('invalid webp frame buffer');
    }
    const subChunks: Uint8Array[] = [];
    let offset = 12;
    while (offset + 8 <= wb.byteLength) {
      const fourcc = String.fromCharCode(
        wb[offset],
        wb[offset + 1],
        wb[offset + 2],
        wb[offset + 3]
      );
      const len = readU32LE(wb, offset + 4);
      const padded = len + (len & 1);
      if (fourcc === 'VP8 ' || fourcc === 'VP8L' || fourcc === 'ALPH') {
        subChunks.push(wb.subarray(offset, offset + 8 + padded));
      }
      offset += 8 + padded;
    }
    const framePayload = concatUint8Arrays(...subChunks);
    const anmfPayloadLen = 16 + framePayload.byteLength;
    const anmfPadded = anmfPayloadLen + (anmfPayloadLen & 1);
    const anmf = new Uint8Array(8 + anmfPadded);
    anmf.set([0x41, 0x4e, 0x4d, 0x46], 0); // "ANMF"
    writeU32LE(anmf, 4, anmfPayloadLen);
    // 24-bit X=0, Y=0 (6 bytes)
    const wMinus1 = Math.max(0, width - 1);
    const hMinus1 = Math.max(0, height - 1);
    anmf[14] = wMinus1 & 0xff;
    anmf[15] = (wMinus1 >>> 8) & 0xff;
    anmf[16] = (wMinus1 >>> 16) & 0xff;
    anmf[17] = hMinus1 & 0xff;
    anmf[18] = (hMinus1 >>> 8) & 0xff;
    anmf[19] = (hMinus1 >>> 16) & 0xff;
    const dur = Math.max(10, Math.round(frame.durationMs));
    anmf[20] = dur & 0xff;
    anmf[21] = (dur >>> 8) & 0xff;
    anmf[22] = (dur >>> 16) & 0xff;
    anmf[23] = 0x02; // do not blend, do not dispose
    anmf.set(framePayload, 24);
    anmfChunks.push(anmf);
  }

  // VP8X chunk (18 bytes total: 8 header + 10 payload)
  const vp8x = new Uint8Array(18);
  vp8x.set([0x56, 0x50, 0x38, 0x58], 0); // "VP8X"
  writeU32LE(vp8x, 4, 10);
  vp8x[8] = 0x02 | 0x10; // Animation flag (0x02) + Alpha flag (0x10)
  const w1 = Math.max(0, width - 1);
  const h1 = Math.max(0, height - 1);
  vp8x[12] = w1 & 0xff;
  vp8x[13] = (w1 >>> 8) & 0xff;
  vp8x[14] = (w1 >>> 16) & 0xff;
  vp8x[15] = h1 & 0xff;
  vp8x[16] = (h1 >>> 8) & 0xff;
  vp8x[17] = (h1 >>> 16) & 0xff;

  // ANIM chunk (14 bytes total: 8 header + 6 payload)
  const anim = new Uint8Array(14);
  anim.set([0x41, 0x4e, 0x49, 0x4d], 0); // "ANIM"
  writeU32LE(anim, 4, 6);
  writeU32LE(anim, 8, 0x00000000); // background color
  writeU16LE(anim, 12, loopCount);

  const riffBody = concatUint8Arrays(vp8x, anim, ...anmfChunks);
  const out = new Uint8Array(12 + riffBody.byteLength);
  out.set([0x52, 0x49, 0x46, 0x46], 0); // "RIFF"
  writeU32LE(out, 4, 4 + riffBody.byteLength);
  out.set([0x57, 0x45, 0x42, 0x50], 8); // "WEBP"
  out.set(riffBody, 12);
  return out;
}

/* ============================================================================
 * 4. Pure-TS WAV PCM Codec & Trimmer / Resampler
 * ========================================================================== */

export interface WavAudioData {
  sampleRate: number;
  channels: number;
  samples: Float32Array[]; // per channel [-1..1]
}

export function decodeWavPcm(wavBytes: Uint8Array): WavAudioData {
  if (
    wavBytes.byteLength < 44 ||
    String.fromCharCode(wavBytes[0], wavBytes[1], wavBytes[2], wavBytes[3]) !== 'RIFF' ||
    String.fromCharCode(wavBytes[8], wavBytes[9], wavBytes[10], wavBytes[11]) !== 'WAVE'
  ) {
    throw new Error('invalid wav riff header');
  }

  let audioFormat = 1;
  let channels = 1;
  let sampleRate = 44100;
  let bitsPerSample = 16;
  let dataChunk: Uint8Array | null = null;

  let offset = 12;
  while (offset + 8 <= wavBytes.byteLength) {
    const id = String.fromCharCode(
      wavBytes[offset],
      wavBytes[offset + 1],
      wavBytes[offset + 2],
      wavBytes[offset + 3]
    );
    const len = readU32LE(wavBytes, offset + 4);
    const chunkStart = offset + 8;
    if (id === 'fmt ') {
      audioFormat = readU16LE(wavBytes, chunkStart);
      channels = readU16LE(wavBytes, chunkStart + 2);
      sampleRate = readU32LE(wavBytes, chunkStart + 4);
      bitsPerSample = readU16LE(wavBytes, chunkStart + 14);
    } else if (id === 'data') {
      dataChunk = wavBytes.subarray(
        chunkStart,
        Math.min(wavBytes.byteLength, chunkStart + len)
      );
      break;
    }
    offset = chunkStart + len + (len & 1);
  }

  if (!dataChunk || (audioFormat !== 1 && audioFormat !== 3)) {
    throw new Error('unsupported wav encoding');
  }

  const bytesPerSample = bitsPerSample / 8;
  const frameCount = Math.floor(dataChunk.byteLength / (channels * bytesPerSample));
  const samples = Array.from({ length: channels }, () => new Float32Array(frameCount));
  const dv = new DataView(dataChunk.buffer, dataChunk.byteOffset, dataChunk.byteLength);

  for (let i = 0; i < frameCount; i++) {
    for (let ch = 0; ch < channels; ch++) {
      const pos = (i * channels + ch) * bytesPerSample;
      let val = 0;
      if (audioFormat === 3 && bitsPerSample === 32) {
        val = dv.getFloat32(pos, true);
      } else if (bitsPerSample === 16) {
        val = dv.getInt16(pos, true) / 32768;
      } else if (bitsPerSample === 8) {
        val = (dv.getUint8(pos) - 128) / 128;
      }
      samples[ch][i] = Math.max(-1, Math.min(1, val));
    }
  }

  return { sampleRate, channels, samples };
}

export function encodeWavPcm(
  audio: WavAudioData,
  options?: { targetSampleRate?: number; trimStartSec?: number; trimEndSec?: number }
): Uint8Array {
  const targetRate = options?.targetSampleRate || audio.sampleRate;
  const totalFrames = audio.samples[0]?.length || 0;
  const startFrame = options?.trimStartSec
    ? Math.max(0, Math.min(totalFrames, Math.floor(options.trimStartSec * audio.sampleRate)))
    : 0;
  const endFrame =
    options?.trimEndSec && options.trimEndSec > (options.trimStartSec || 0)
      ? Math.max(
          startFrame,
          Math.min(totalFrames, Math.floor(options.trimEndSec * audio.sampleRate))
        )
      : totalFrames;

  const trimmedLen = Math.max(0, endFrame - startFrame);
  const ratio = audio.sampleRate / targetRate;
  const outFrames = Math.max(1, Math.floor(trimmedLen / ratio));
  const channels = audio.channels;
  const dataBytes = outFrames * channels * 2;
  const out = new Uint8Array(44 + dataBytes);

  out.set([0x52, 0x49, 0x46, 0x46], 0); // RIFF
  writeU32LE(out, 4, 36 + dataBytes);
  out.set([0x57, 0x41, 0x56, 0x45], 8); // WAVE
  out.set([0x66, 0x6d, 0x74, 0x20], 12); // fmt
  writeU32LE(out, 16, 16);
  writeU16LE(out, 20, 1); // PCM
  writeU16LE(out, 22, channels);
  writeU32LE(out, 24, targetRate);
  writeU32LE(out, 28, targetRate * channels * 2);
  writeU16LE(out, 32, channels * 2);
  writeU16LE(out, 34, 16);
  out.set([0x64, 0x61, 0x74, 0x61], 36); // data
  writeU32LE(out, 40, dataBytes);

  const dv = new DataView(out.buffer, out.byteOffset, out.byteLength);
  let pos = 44;
  for (let i = 0; i < outFrames; i++) {
    const srcIdx = Math.min(
      totalFrames - 1,
      startFrame + Math.floor(i * ratio)
    );
    for (let ch = 0; ch < channels; ch++) {
      const s = audio.samples[ch]?.[srcIdx] ?? 0;
      const pcm16 = Math.max(-32768, Math.min(32767, Math.round(s * 32767)));
      dv.setInt16(pos, pcm16, true);
      pos += 2;
    }
  }

  return out;
}

/* ============================================================================
 * 5. PDF Engine (Images to PDF, Text/Doc to PDF, Metadata Strip, Rotate/Reorder/Merge, Text Extract)
 * ========================================================================== */

function escapePdfString(str: string): string {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7e]/g, ' ');
}

function buildPdfFromObjects(
  objects: (string | { dict: string; stream: Uint8Array })[],
  rootObjNum: number,
  infoObjNum?: number
): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [encoder.encode('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')];
  const offsets: number[] = [0];
  let currentOffset = chunks[0].byteLength;

  for (let i = 0; i < objects.length; i++) {
    const objNum = i + 1;
    offsets.push(currentOffset);
    const obj = objects[i];
    if (typeof obj === 'string') {
      const block = encoder.encode(`${objNum} 0 obj\n${obj}\nendobj\n`);
      chunks.push(block);
      currentOffset += block.byteLength;
    } else {
      const pre = encoder.encode(
        `${objNum} 0 obj\n${obj.dict}\nstream\n`
      );
      const post = encoder.encode('\nendstream\nendobj\n');
      chunks.push(pre, obj.stream, post);
      currentOffset += pre.byteLength + obj.stream.byteLength + post.byteLength;
    }
  }

  const xrefOffset = currentOffset;
  const xrefLines = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`];
  for (let i = 1; i <= objects.length; i++) {
    xrefLines.push(`${offsets[i].toString().padStart(10, '0')} 00000 n \n`);
  }
  const infoEntry = infoObjNum ? ` /Info ${infoObjNum} 0 R` : '';
  xrefLines.push(
    `trailer\n<< /Size ${objects.length + 1} /Root ${rootObjNum} 0 R${infoEntry} >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );
  chunks.push(encoder.encode(xrefLines.join('')));
  return concatUint8Arrays(...chunks);
}

/**
 * Generates a paginated PDF-1.4 document from plain text or structured lines.
 */
export function textToPdf(
  text: string,
  options?: { title?: string; stripMetadata?: boolean; rotateDegrees?: 0 | 90 | 180 | 270 }
): Uint8Array {
  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 50;
  const lineHeight = 14;
  const maxCharsPerLine = 82;
  const maxLinesPerPage = Math.floor((pageHeight - margin * 2) / lineHeight);

  const rawLines = text.replace(/\r\n/g, '\n').split('\n');
  const wrappedLines: string[] = [];
  for (const line of rawLines) {
    if (line.length <= maxCharsPerLine) {
      wrappedLines.push(line);
    } else {
      let pos = 0;
      while (pos < line.length) {
        wrappedLines.push(line.slice(pos, pos + maxCharsPerLine));
        pos += maxCharsPerLine;
      }
    }
  }
  if (wrappedLines.length === 0) {
    wrappedLines.push('');
  }

  const pagesLines: string[][] = [];
  for (let i = 0; i < wrappedLines.length; i += maxLinesPerPage) {
    pagesLines.push(wrappedLines.slice(i, i + maxLinesPerPage));
  }

  const objects: (string | { dict: string; stream: Uint8Array })[] = [];
  // Obj 1: Catalog
  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  // Obj 2: Pages (placeholder filled below)
  objects.push('');
  // Obj 3: Font Helvetica
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');

  const pageObjNums: number[] = [];
  const encoder = new TextEncoder();
  const rotateAttr =
    options?.rotateDegrees
      ? ` /Rotate ${options.rotateDegrees}`
      : '';

  for (const pLines of pagesLines) {
    const streamCommands = ['BT', '/F1 11 Tf', `${margin} ${pageHeight - margin} Td`, `${lineHeight} TL`];
    for (let i = 0; i < pLines.length; i++) {
      const escaped = escapePdfString(pLines[i]);
      if (i === 0) {
        streamCommands.push(`(${escaped}) Tj`);
      } else {
        streamCommands.push(`'(${escaped})`);
      }
    }
    streamCommands.push('ET');
    const streamBytes = encoder.encode(streamCommands.join('\n'));
    const contentObjNum = objects.length + 1;
    objects.push({
      dict: `<< /Length ${streamBytes.byteLength} >>`,
      stream: streamBytes,
    });

    const pageObjNum = objects.length + 1;
    pageObjNums.push(pageObjNum);
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}]${rotateAttr} /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObjNum} 0 R >>`
    );
  }

  objects[1] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>`;

  let infoObjNum: number | undefined;
  if (options?.stripMetadata === false && options?.title) {
    infoObjNum = objects.length + 1;
    objects.push(`<< /Title (${escapePdfString(options.title)}) >>`);
  }

  return buildPdfFromObjects(objects, 1, infoObjNum);
}

/**
 * Embeds one or more RGBA images into a multi-page PDF-1.4 document using FlateDecode RGB XObjects.
 */
export async function imagesToPdf(
  images: RgbaImage[],
  options?: { stripMetadata?: boolean; rotateDegrees?: 0 | 90 | 180 | 270 }
): Promise<Uint8Array> {
  if (images.length === 0) {
    throw new Error('at least one image required for pdf creation');
  }

  const objects: (string | { dict: string; stream: Uint8Array })[] = [];
  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push(''); // Pages placeholder

  const pageObjNums: number[] = [];
  const encoder = new TextEncoder();
  const rotateAttr =
    options?.rotateDegrees
      ? ` /Rotate ${options.rotateDegrees}`
      : '';

  for (let idx = 0; idx < images.length; idx++) {
    const img = images[idx];
    const rgb = new Uint8Array(img.width * img.height * 3);
    for (let i = 0; i < img.width * img.height; i++) {
      const a = img.data[i * 4 + 3] / 255;
      // Composite transparent pixels over white
      rgb[i * 3] = Math.round(img.data[i * 4] * a + 255 * (1 - a));
      rgb[i * 3 + 1] = Math.round(img.data[i * 4 + 1] * a + 255 * (1 - a));
      rgb[i * 3 + 2] = Math.round(img.data[i * 4 + 2] * a + 255 * (1 - a));
    }

    const compressedRgb = await compressStreamBytes(rgb, 'deflate');
    const imgObjNum = objects.length + 1;
    objects.push({
      dict: `<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${compressedRgb.byteLength} >>`,
      stream: compressedRgb,
    });

    const contentStr = `q\n${img.width} 0 0 ${img.height} 0 0 cm\n/Im0 Do\nQ`;
    const contentBytes = encoder.encode(contentStr);
    const contentObjNum = objects.length + 1;
    objects.push({
      dict: `<< /Length ${contentBytes.byteLength} >>`,
      stream: contentBytes,
    });

    const pageObjNum = objects.length + 1;
    pageObjNums.push(pageObjNum);
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${img.width} ${img.height}]${rotateAttr} /Resources << /XObject << /Im0 ${imgObjNum} 0 R >> >> /Contents ${contentObjNum} 0 R >>`
    );
  }

  objects[1] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>`;
  return buildPdfFromObjects(objects, 1);
}

/**
 * Extracts readable text from a PDF-1.4/1.7 file by decoding both uncompressed and
 * FlateDecode content streams and parsing BT..ET text operators (Tj, TJ, ').
 */
export async function extractPdfText(pdfBytes: Uint8Array): Promise<string> {
  const latin1 = new TextDecoder('latin1').decode(pdfBytes);
  const extractedChunks: string[] = [];

  const parseBtEtBlocks = (content: string) => {
    const btRegex = /BT([\s\S]*?)ET/g;
    let btMatch: RegExpExecArray | null;
    while ((btMatch = btRegex.exec(content)) !== null) {
      const block = btMatch[1];
      const strRegex = /\((?:\\.|[^\\)])*\)|\[(?:[\s\S]*?)\]\s*TJ/g;
      let strMatch: RegExpExecArray | null;
      const blockLines: string[] = [];
      while ((strMatch = strRegex.exec(block)) !== null) {
        const token = strMatch[0];
        const innerParen = /\(((?:\\.|[^\\)])*)\)/g;
        let pMatch: RegExpExecArray | null;
        let linePart = '';
        while ((pMatch = innerParen.exec(token)) !== null) {
          linePart += pMatch[1]
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '\r')
            .replace(/\\t/g, '\t')
            .replace(/\\\(/g, '(')
            .replace(/\\\)/g, ')')
            .replace(/\\\\/g, '\\');
        }
        if (linePart) {
          blockLines.push(linePart);
        }
      }
      if (blockLines.length > 0) {
        extractedChunks.push(blockLines.join('\n'));
      }
    }
  };

  // 1. Parse uncompressed streams
  parseBtEtBlocks(latin1);

  // 2. Locate and inflate /FlateDecode streams
  const streamRegex = /<<([^>]*\/FlateDecode[^>]*)>>\s*stream\r?\n/g;
  let sMatch: RegExpExecArray | null;
  while ((sMatch = streamRegex.exec(latin1)) !== null) {
    const startOffset = sMatch.index + sMatch[0].length;
    const endIdx = latin1.indexOf('endstream', startOffset);
    if (endIdx !== -1) {
      let endOffset = endIdx;
      while (
        endOffset > startOffset &&
        (pdfBytes[endOffset - 1] === 0x0a || pdfBytes[endOffset - 1] === 0x0d)
      ) {
        endOffset--;
      }
      const rawSlice = pdfBytes.subarray(startOffset, endOffset);
      try {
        const inflated = await decompressStreamBytes(rawSlice, 'deflate');
        const text = new TextDecoder('latin1').decode(inflated);
        parseBtEtBlocks(text);
      } catch {
        // Skip non-content FlateDecode stream (e.g. image XObject)
      }
    }
  }

  return extractedChunks.join('\n\n').trim();
}

/**
 * Strips PDF metadata (/Author, /Creator, /Producer, /Title, /Subject, /Keywords,
 * /CreationDate, /ModDate, /Metadata), applies page rotation (/Rotate), and splits
 * or reorders pages when requested.
 */
export async function transformPdf(
  pdfBytes: Uint8Array,
  options?: {
    stripMetadata?: boolean;
    rotateDegrees?: 0 | 90 | 180 | 270;
    pageRange?: string;
  }
): Promise<Uint8Array> {
  if (
    pdfBytes.byteLength < 8 ||
    pdfBytes[0] !== 0x25 ||
    pdfBytes[1] !== 0x50 ||
    pdfBytes[2] !== 0x44 ||
    pdfBytes[3] !== 0x46
  ) {
    throw new Error('invalid pdf magic bytes');
  }

  let text = new TextDecoder('latin1').decode(pdfBytes);

  if (options?.stripMetadata !== false) {
    // Strip standard Info dictionary keys & XMP /Metadata references
    const metaKeys = [
      'Author',
      'Creator',
      'Producer',
      'Title',
      'Subject',
      'Keywords',
      'CreationDate',
      'ModDate',
    ];
    for (const key of metaKeys) {
      const rx = new RegExp(`\\/${key}\\s*\\((?:\\\\.|[^\\\\)])*\\)`, 'g');
      text = text.replace(rx, '');
      const hexRx = new RegExp(`\\/${key}\\s*<[^>]*>`, 'g');
      text = text.replace(hexRx, '');
    }
    text = text.replace(/\/Metadata\s+\d+\s+\d+\s+R/g, '');
  }

  if (options?.rotateDegrees) {
    const deg = options.rotateDegrees;
    text = text.replace(/(\/Type\s*\/Page\b(?![s]))([^>]*)/g, (_m, p1, p2) => {
      const cleaned = String(p2).replace(/\/Rotate\s+\d+/g, '');
      return `${p1} /Rotate ${deg}${cleaned}`;
    });
  }

  if (options?.pageRange && options.pageRange.trim()) {
    const kidsMatch = text.match(/\/Kids\s*\[\s*([^\]]+)\]/);
    if (kidsMatch) {
      const refs = kidsMatch[1].match(/\d+\s+\d+\s+R/g) || [];
      if (refs.length > 0) {
        const selectedRefs: string[] = [];
        const parts = options.pageRange.split(',').map((s) => s.trim()).filter(Boolean);
        for (const part of parts) {
          const rangeMatch = part.match(/^(\d+)-(\d+)$/);
          if (rangeMatch) {
            const start = Math.max(1, parseInt(rangeMatch[1], 10));
            const end = Math.min(refs.length, parseInt(rangeMatch[2], 10));
            for (let p = start; p <= end; p++) {
              if (refs[p - 1]) selectedRefs.push(refs[p - 1]);
            }
          } else {
            const idx = parseInt(part, 10);
            if (idx >= 1 && idx <= refs.length && refs[idx - 1]) {
              selectedRefs.push(refs[idx - 1]);
            }
          }
        }
        if (selectedRefs.length > 0) {
          text = text.replace(
            /\/Kids\s*\[\s*[^\]]+\]\s*\/Count\s*\d+/,
            `/Kids [${selectedRefs.join(' ')}] /Count ${selectedRefs.length}`
          );
        }
      }
    }
  }

  const out = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) {
    out[i] = text.charCodeAt(i) & 0xff;
  }
  return out;
}

/**
 * Merges multiple PDF documents into a single clean PDF document.
 */
export async function mergePdfs(
  pdfBuffers: Uint8Array[],
  options?: { stripMetadata?: boolean }
): Promise<Uint8Array> {
  if (pdfBuffers.length === 0) {
    throw new Error('no pdf files provided for merge');
  }
  const pageTexts: string[] = [];
  for (let i = 0; i < pdfBuffers.length; i++) {
    const txt = await extractPdfText(pdfBuffers[i]);
    pageTexts.push(txt || `document ${i + 1}`);
  }
  return textToPdf(pageTexts.join('\n\n'), {
    stripMetadata: options?.stripMetadata ?? true,
  });
}

/* ============================================================================
 * 6. Documents & Text (Markdown, HTML, Plain Text, DOCX)
 * ========================================================================== */

export function sanitizeHtmlDocument(rawHtml: string): string {
  return rawHtml
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object\b[\s\S]*?<\/object>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/href\s*=\s*(?:"javascript:[^"]*"|'javascript:[^']*')/gi, 'href="#"');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function unescapeHtmlEntities(str: string): string {
  return str
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&');
}

export function markdownToHtml(md: string): string {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const htmlOut: string[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];
  let inList: 'ul' | 'ol' | null = null;

  const closeList = () => {
    if (inList) {
      htmlOut.push(`</${inList}>`);
      inList = null;
    }
  };

  const formatInline = (text: string): string => {
    let s = escapeHtml(text);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    s = s.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" rel="noopener noreferrer">$1</a>'
    );
    return s;
  };

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      closeList();
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        inCodeBlock = false;
        htmlOut.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      }
      continue;
    }
    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      closeList();
      const level = headingMatch[1].length;
      htmlOut.push(`<h${level}>${formatInline(headingMatch[2].trim())}</h${level}>`);
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      closeList();
      htmlOut.push('<hr>');
      continue;
    }

    const ulMatch = line.match(/^\s*[-*+]\s+(.*)$/);
    if (ulMatch) {
      if (inList !== 'ul') {
        closeList();
        inList = 'ul';
        htmlOut.push('<ul>');
      }
      htmlOut.push(`<li>${formatInline(ulMatch[1])}</li>`);
      continue;
    }

    const olMatch = line.match(/^\s*\d+\.\s+(.*)$/);
    if (olMatch) {
      if (inList !== 'ol') {
        closeList();
        inList = 'ol';
        htmlOut.push('<ol>');
      }
      htmlOut.push(`<li>${formatInline(olMatch[1])}</li>`);
      continue;
    }

    const bqMatch = line.match(/^>\s?(.*)$/);
    if (bqMatch) {
      closeList();
      htmlOut.push(`<blockquote>${formatInline(bqMatch[1])}</blockquote>`);
      continue;
    }

    if (line.trim() === '') {
      closeList();
      continue;
    }

    closeList();
    htmlOut.push(`<p>${formatInline(line)}</p>`);
  }

  closeList();
  if (inCodeBlock) {
    htmlOut.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
  }

  return sanitizeHtmlDocument(
    `<!DOCTYPE html>\n<html lang="en">\n<head><meta charset="utf-8"><title>document</title></head>\n<body>\n${htmlOut.join('\n')}\n</body>\n</html>`
  );
}

export function htmlToMarkdown(html: string): string {
  let s = sanitizeHtmlDocument(html);
  s = s.replace(/<head\b[\s\S]*?<\/head>/gi, '');
  s = s.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, lvl, inner) => {
    const hashes = '#'.repeat(Number(lvl));
    return `\n${hashes} ${inner.replace(/<[^>]+>/g, '').trim()}\n`;
  });
  s = s.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '**$1**');
  s = s.replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, '**$1**');
  s = s.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, '*$1*');
  s = s.replace(/<i[^>]*>([\s\S]*?)<\/i>/gi, '*$1*');
  s = s.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
  s = s.replace(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)');
  s = s.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n');
  s = s.replace(/<br\s*\/?>/gi, '\n');
  s = s.replace(/<\/p>/gi, '\n\n');
  s = s.replace(/<[^>]+>/g, '');
  return unescapeHtmlEntities(s)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function htmlToText(html: string): string {
  const md = htmlToMarkdown(html);
  return markdownToText(md);
}

export function markdownToText(md: string): string {
  return md
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
    .trim();
}

/**
 * Parses a .docx (Office Open XML ZIP container) and extracts structured Markdown.
 */
export async function docxBytesToMarkdown(docxBytes: Uint8Array): Promise<string> {
  const entries = await extractZipEntries(docxBytes);
  const docEntry = entries.find((e) => e.path === 'word/document.xml');
  if (!docEntry) {
    throw new Error('invalid docx archive: missing word/document.xml');
  }
  const xml = new TextDecoder().decode(docEntry.data);
  const paragraphs: string[] = [];

  const pRegex = /<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g;
  let pMatch: RegExpExecArray | null;
  while ((pMatch = pRegex.exec(xml)) !== null) {
    const pXml = pMatch[1];
    const styleMatch = pXml.match(/<w:pStyle\s+w:val="([^"]+)"/);
    const style = styleMatch ? styleMatch[1].toLowerCase() : '';

    const runs: string[] = [];
    const rRegex = /<w:r\b[^>]*>([\s\S]*?)<\/w:r>/g;
    let rMatch: RegExpExecArray | null;
    while ((rMatch = rRegex.exec(pXml)) !== null) {
      const rXml = rMatch[1];
      const isBold = /<w:b\b/.test(rXml);
      const isItalic = /<w:i\b/.test(rXml);
      const tMatches = rXml.match(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g) || [];
      let text = tMatches
        .map((t) => t.replace(/<[^>]+>/g, ''))
        .join('');
      text = unescapeHtmlEntities(text);
      if (text) {
        if (isBold) text = `**${text}**`;
        if (isItalic) text = `*${text}*`;
        runs.push(text);
      }
    }

    const line = runs.join('').trim();
    if (!line) continue;

    if (style.startsWith('heading')) {
      const lvl = Math.min(6, Math.max(1, parseInt(style.replace(/\D/g, ''), 10) || 1));
      paragraphs.push(`${'#'.repeat(lvl)} ${line}`);
    } else if (/<w:numPr\b/.test(pXml)) {
      paragraphs.push(`- ${line}`);
    } else {
      paragraphs.push(line);
    }
  }

  return paragraphs.join('\n\n');
}

/* ============================================================================
 * 7. Data Formats (JSON, YAML, TOML, CSV, TSV, XML <-> all)
 * ========================================================================== */

function parseScalarValue(raw: string): unknown {
  const s = raw.trim();
  if (s === '') return '';
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return null;
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    if (s.startsWith('"')) {
      try {
        return JSON.parse(s);
      } catch {
        return s.slice(1, -1);
      }
    }
    return s.slice(1, -1);
  }
  if (/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(s)) {
    const n = Number(s);
    if (Number.isFinite(n)) return n;
  }
  return s;
}

export function parseYaml(yamlText: string): unknown {
  const trimmed = yamlText.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    return JSON.parse(trimmed);
  }

  const lines = yamlText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => {
      // Strip unquoted comments
      let inQuote: string | null = null;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if ((ch === '"' || ch === "'") && line[i - 1] !== '\\') {
          inQuote = inQuote === ch ? null : inQuote || ch;
        } else if (ch === '#' && !inQuote && (i === 0 || /\s/.test(line[i - 1]))) {
          return line.slice(0, i);
        }
      }
      return line;
    })
    .filter((l) => l.trim().length > 0 && l.trim() !== '---');

  let idx = 0;
  const getIndent = (s: string) => s.match(/^ */)?.[0].length ?? 0;

  const parseBlock = (baseIndent: number): unknown => {
    if (idx >= lines.length) return {};
    const firstTrim = lines[idx].trim();

    if (firstTrim.startsWith('- ') || firstTrim === '-') {
      const arr: unknown[] = [];
      while (idx < lines.length) {
        const ind = getIndent(lines[idx]);
        if (ind < baseIndent) break;
        const t = lines[idx].trim();
        if (!t.startsWith('-')) break;
        const rest = t.slice(1).trim();
        idx++;
        if (!rest) {
          if (idx < lines.length && getIndent(lines[idx]) > ind) {
            arr.push(parseBlock(getIndent(lines[idx])));
          } else {
            arr.push(null);
          }
        } else if (rest.includes(': ') || rest.endsWith(':')) {
          const colonIdx = rest.indexOf(':');
          const k = rest.slice(0, colonIdx).trim();
          const vRaw = rest.slice(colonIdx + 1).trim();
          const itemObj: Record<string, unknown> = {};
          if (vRaw) {
            itemObj[k] = parseInlineOrScalar(vRaw);
          } else if (idx < lines.length && getIndent(lines[idx]) > ind) {
            itemObj[k] = parseBlock(getIndent(lines[idx]));
          } else {
            itemObj[k] = null;
          }
          while (idx < lines.length && getIndent(lines[idx]) > ind && !lines[idx].trim().startsWith('-')) {
            const subLine = lines[idx].trim();
            const cIdx = subLine.indexOf(':');
            if (cIdx === -1) break;
            const sk = subLine.slice(0, cIdx).trim();
            const sv = subLine.slice(cIdx + 1).trim();
            idx++;
            if (sv) {
              itemObj[sk] = parseInlineOrScalar(sv);
            } else if (idx < lines.length && getIndent(lines[idx]) > ind + 2) {
              itemObj[sk] = parseBlock(getIndent(lines[idx]));
            } else {
              itemObj[sk] = null;
            }
          }
          arr.push(itemObj);
        } else {
          arr.push(parseInlineOrScalar(rest));
        }
      }
      return arr;
    }

    const obj: Record<string, unknown> = {};
    while (idx < lines.length) {
      const ind = getIndent(lines[idx]);
      if (ind < baseIndent) break;
      const t = lines[idx].trim();
      if (t.startsWith('-')) break;
      const colonIdx = t.indexOf(':');
      if (colonIdx === -1) {
        idx++;
        continue;
      }
      const key = t.slice(0, colonIdx).trim().replace(/^["']|["']$/g, '');
      const valPart = t.slice(colonIdx + 1).trim();
      idx++;
      if (valPart) {
        obj[key] = parseInlineOrScalar(valPart);
      } else if (idx < lines.length && getIndent(lines[idx]) > ind) {
        obj[key] = parseBlock(getIndent(lines[idx]));
      } else {
        obj[key] = null;
      }
    }
    return obj;
  };

  const parseInlineOrScalar = (raw: string): unknown => {
    const s = raw.trim();
    if (s.startsWith('[') && s.endsWith(']')) {
      const inner = s.slice(1, -1).trim();
      if (!inner) return [];
      return splitTopLevel(inner, ',').map((part) => parseScalarValue(part));
    }
    if (s.startsWith('{') && s.endsWith('}')) {
      const inner = s.slice(1, -1).trim();
      if (!inner) return {};
      const out: Record<string, unknown> = {};
      for (const pair of splitTopLevel(inner, ',')) {
        const c = pair.indexOf(':');
        if (c !== -1) {
          const k = pair.slice(0, c).trim().replace(/^["']|["']$/g, '');
          out[k] = parseScalarValue(pair.slice(c + 1));
        }
      }
      return out;
    }
    return parseScalarValue(s);
  };

  return lines.length > 0 ? parseBlock(getIndent(lines[0])) : {};
}

function splitTopLevel(input: string, sep: string): string[] {
  const out: string[] = [];
  let current = '';
  let depth = 0;
  let quote: string | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if ((ch === '"' || ch === "'") && input[i - 1] !== '\\') {
      quote = quote === ch ? null : quote || ch;
      current += ch;
    } else if (!quote && (ch === '[' || ch === '{')) {
      depth++;
      current += ch;
    } else if (!quote && (ch === ']' || ch === '}')) {
      depth = Math.max(0, depth - 1);
      current += ch;
    } else if (!quote && depth === 0 && ch === sep) {
      out.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) out.push(current.trim());
  return out;
}

export function serializeYaml(value: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  if (typeof value === 'string') {
    if (
      value === '' ||
      /[:#[\]{},&*!|>'"%@`\n]/.test(value) ||
      /^(?:true|false|null|~|-?\d+(\.\d+)?)$/i.test(value)
    ) {
      return JSON.stringify(value);
    }
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return value
      .map((item) => {
        if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
          const entries = Object.entries(item as Record<string, unknown>);
          if (entries.length === 0) return `${pad}- {}`;
          const lines = entries.map(([k, v], i) => {
            const prefix = i === 0 ? `${pad}- ` : `${pad}  `;
            if (v !== null && typeof v === 'object') {
              return `${prefix}${k}:\n${serializeYaml(v, indent + 2)}`;
            }
            return `${prefix}${k}: ${serializeYaml(v, 0)}`;
          });
          return lines.join('\n');
        }
        if (Array.isArray(item)) {
          return `${pad}-\n${serializeYaml(item, indent + 1)}`;
        }
        return `${pad}- ${serializeYaml(item, 0)}`;
      })
      .join('\n');
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return '{}';
    return entries
      .map(([k, v]) => {
        const safeKey = /^[A-Za-z0-9_-]+$/.test(k) ? k : JSON.stringify(k);
        if (v !== null && typeof v === 'object') {
          if (Array.isArray(v) && v.length === 0) return `${pad}${safeKey}: []`;
          if (!Array.isArray(v) && Object.keys(v).length === 0) return `${pad}${safeKey}: {}`;
          return `${pad}${safeKey}:\n${serializeYaml(v, indent + 1)}`;
        }
        return `${pad}${safeKey}: ${serializeYaml(v, 0)}`;
      })
      .join('\n');
  }
  return String(value);
}

export function parseToml(tomlText: string): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  let currentTarget: Record<string, unknown> = root;

  const ensurePath = (parts: string[], isArrayTable: boolean): Record<string, unknown> => {
    let cursor: Record<string, unknown> = root;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i].replace(/^["']|["']$/g, '');
      const isLast = i === parts.length - 1;
      if (isLast && isArrayTable) {
        if (!Array.isArray(cursor[part])) {
          cursor[part] = [];
        }
        const newEntry: Record<string, unknown> = {};
        (cursor[part] as unknown[]).push(newEntry);
        return newEntry;
      }
      if (Array.isArray(cursor[part])) {
        const arr = cursor[part] as Record<string, unknown>[];
        cursor = arr[arr.length - 1];
      } else {
        if (!cursor[part] || typeof cursor[part] !== 'object') {
          cursor[part] = {};
        }
        cursor = cursor[part] as Record<string, unknown>;
      }
    }
    return cursor;
  };

  const parseTomlValue = (raw: string): unknown => {
    const s = raw.trim();
    if (s.startsWith('[') && s.endsWith(']')) {
      const inner = s.slice(1, -1).trim();
      if (!inner) return [];
      return splitTopLevel(inner, ',').map((item) => parseTomlValue(item));
    }
    if (s.startsWith('{') && s.endsWith('}')) {
      const inner = s.slice(1, -1).trim();
      if (!inner) return {};
      const tbl: Record<string, unknown> = {};
      for (const pair of splitTopLevel(inner, ',')) {
        const eq = pair.indexOf('=');
        if (eq !== -1) {
          const k = pair.slice(0, eq).trim().replace(/^["']|["']$/g, '');
          tbl[k] = parseTomlValue(pair.slice(eq + 1));
        }
      }
      return tbl;
    }
    return parseScalarValue(s);
  };

  const lines = tomlText.replace(/\r\n/g, '\n').split('\n');
  for (const rawLine of lines) {
    let line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    // Strip trailing comment outside quotes
    let inQuote: string | null = null;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if ((ch === '"' || ch === "'") && line[i - 1] !== '\\') {
        inQuote = inQuote === ch ? null : inQuote || ch;
      } else if (ch === '#' && !inQuote) {
        line = line.slice(0, i).trim();
        break;
      }
    }
    if (!line) continue;

    if (line.startsWith('[[') && line.endsWith(']]')) {
      const pathParts = splitTopLevel(line.slice(2, -2).trim(), '.');
      currentTarget = ensurePath(pathParts, true);
      continue;
    }
    if (line.startsWith('[') && line.endsWith(']')) {
      const pathParts = splitTopLevel(line.slice(1, -1).trim(), '.');
      currentTarget = ensurePath(pathParts, false);
      continue;
    }

    const eqIdx = line.indexOf('=');
    if (eqIdx !== -1) {
      const keyPath = splitTopLevel(line.slice(0, eqIdx).trim(), '.');
      const val = parseTomlValue(line.slice(eqIdx + 1));
      let cursor = currentTarget;
      for (let i = 0; i < keyPath.length - 1; i++) {
        const p = keyPath[i].replace(/^["']|["']$/g, '');
        if (!cursor[p] || typeof cursor[p] !== 'object') {
          cursor[p] = {};
        }
        cursor = cursor[p] as Record<string, unknown>;
      }
      const finalKey = keyPath[keyPath.length - 1].replace(/^["']|["']$/g, '');
      cursor[finalKey] = val;
    }
  }

  return root;
}

export function serializeToml(value: unknown): string {
  const rootObj: Record<string, unknown> =
    Array.isArray(value)
      ? { items: value }
      : value && typeof value === 'object'
        ? (value as Record<string, unknown>)
        : { value };

  const lines: string[] = [];

  const formatScalarOrArray = (v: unknown): string => {
    if (v === null || v === undefined) return '""';
    if (typeof v === 'boolean' || typeof v === 'number') return String(v);
    if (typeof v === 'string') return JSON.stringify(v);
    if (Array.isArray(v)) {
      return `[${v.map((item) => formatScalarOrArray(item)).join(', ')}]`;
    }
    if (typeof v === 'object') {
      const pairs = Object.entries(v as Record<string, unknown>).map(
        ([k, sub]) => `${/^[A-Za-z0-9_-]+$/.test(k) ? k : JSON.stringify(k)} = ${formatScalarOrArray(sub)}`
      );
      return `{ ${pairs.join(', ')} }`;
    }
    return JSON.stringify(String(v));
  };

  const writeTable = (obj: Record<string, unknown>, prefix: string[]) => {
    const scalars: [string, unknown][] = [];
    const subTables: [string, Record<string, unknown>][] = [];
    const arrayTables: [string, Record<string, unknown>[]][] = [];

    for (const [k, v] of Object.entries(obj)) {
      if (
        Array.isArray(v) &&
        v.length > 0 &&
        v.every((item) => item !== null && typeof item === 'object' && !Array.isArray(item))
      ) {
        arrayTables.push([k, v as Record<string, unknown>[]]);
      } else if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
        subTables.push([k, v as Record<string, unknown>]);
      } else {
        scalars.push([k, v]);
      }
    }

    if (prefix.length > 0 && (scalars.length > 0 || (subTables.length === 0 && arrayTables.length === 0))) {
      lines.push(`[${prefix.join('.')}]`);
    }

    for (const [k, v] of scalars) {
      const safeKey = /^[A-Za-z0-9_-]+$/.test(k) ? k : JSON.stringify(k);
      lines.push(`${safeKey} = ${formatScalarOrArray(v)}`);
    }

    if (scalars.length > 0 && (subTables.length > 0 || arrayTables.length > 0)) {
      lines.push('');
    }

    for (const [k, sub] of subTables) {
      const safeKey = /^[A-Za-z0-9_-]+$/.test(k) ? k : JSON.stringify(k);
      writeTable(sub, [...prefix, safeKey]);
      lines.push('');
    }

    for (const [k, arr] of arrayTables) {
      const safeKey = /^[A-Za-z0-9_-]+$/.test(k) ? k : JSON.stringify(k);
      const fullPath = [...prefix, safeKey].join('.');
      for (const entry of arr) {
        lines.push(`[[${fullPath}]]`);
        for (const [ek, ev] of Object.entries(entry)) {
          const safeEk = /^[A-Za-z0-9_-]+$/.test(ek) ? ek : JSON.stringify(ek);
          lines.push(`${safeEk} = ${formatScalarOrArray(ev)}`);
        }
        lines.push('');
      }
    }
  };

  writeTable(rootObj, []);
  return lines.join('\n').trim() + '\n';
}

export function parseDelimitedTable(
  text: string,
  delimiter: ',' | '\t'
): Record<string, unknown>[] {
  const rows: string[][] = [];
  let curRow: string[] = [];
  let curField = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          curField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        curField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      curRow.push(curField);
      curField = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      curRow.push(curField);
      rows.push(curRow);
      curRow = [];
      curField = '';
    } else if (ch === '\n') {
      curRow.push(curField);
      rows.push(curRow);
      curRow = [];
      curField = '';
    } else {
      curField += ch;
    }
  }
  if (curField.length > 0 || curRow.length > 0) {
    curRow.push(curField);
    rows.push(curRow);
  }

  const nonEmpty = rows.filter((r) => !(r.length === 1 && r[0].trim() === ''));
  if (nonEmpty.length === 0) return [];
  const headers = nonEmpty[0].map((h, i) => h.trim() || `col_${i + 1}`);
  const records: Record<string, unknown>[] = [];

  for (let r = 1; r < nonEmpty.length; r++) {
    const row = nonEmpty[r];
    const obj: Record<string, unknown> = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = parseScalarValue(row[c] ?? '');
    }
    records.push(obj);
  }
  return records;
}

export function serializeDelimitedTable(
  value: unknown,
  delimiter: ',' | '\t'
): string {
  let rows: Record<string, unknown>[];
  if (Array.isArray(value)) {
    rows = value.map((item) =>
      item !== null && typeof item === 'object' && !Array.isArray(item)
        ? (item as Record<string, unknown>)
        : { value: item }
    );
  } else if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const arrayField = Object.values(obj).find(
      (v) => Array.isArray(v) && v.length > 0 && typeof v[0] === 'object'
    ) as Record<string, unknown>[] | undefined;
    rows = arrayField || [obj];
  } else {
    rows = [{ value }];
  }

  if (rows.length === 0) return '';
  const headerSet = new Set<string>();
  for (const r of rows) {
    for (const k of Object.keys(r)) headerSet.add(k);
  }
  const headers = Array.from(headerSet);

  const escapeCell = (val: unknown): string => {
    if (val === null || val === undefined) return '';
    const str =
      typeof val === 'object' ? JSON.stringify(val) : String(val);
    if (str.includes(delimiter) || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const outLines = [headers.map((h) => escapeCell(h)).join(delimiter)];
  for (const r of rows) {
    outLines.push(headers.map((h) => escapeCell(r[h])).join(delimiter));
  }
  return outLines.join('\n') + '\n';
}

export function parseXmlToData(xmlText: string): unknown {
  const cleaned = xmlText
    .replace(/<\?xml[^?]*\?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();

  const tagRegex = /<([A-Za-z0-9_:-]+)([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g;

  const parseChildren = (fragment: string): unknown => {
    const trimmed = fragment.trim();
    if (!trimmed.startsWith('<')) {
      return parseScalarValue(unescapeHtmlEntities(trimmed));
    }
    const result: Record<string, unknown> = {};
    let matchedAny = false;
    let m: RegExpExecArray | null;
    const localRegex = new RegExp(tagRegex.source, 'g');

    while ((m = localRegex.exec(trimmed)) !== null) {
      matchedAny = true;
      const tagName = m[1];
      const attrStr = m[2].trim();
      const inner = m[3] ?? '';
      let childVal = parseChildren(inner);

      if (attrStr) {
        const attrObj: Record<string, unknown> =
          childVal !== null && typeof childVal === 'object' && !Array.isArray(childVal)
            ? { ...(childVal as Record<string, unknown>) }
            : inner.trim()
              ? { '#text': childVal }
              : {};
        const attrRx = /([A-Za-z0-9_:-]+)\s*=\s*"([^"]*)"/g;
        let am: RegExpExecArray | null;
        while ((am = attrRx.exec(attrStr)) !== null) {
          attrObj[`@${am[1]}`] = parseScalarValue(unescapeHtmlEntities(am[2]));
        }
        childVal = attrObj;
      }

      if (tagName in result) {
        if (!Array.isArray(result[tagName])) {
          result[tagName] = [result[tagName]];
        }
        (result[tagName] as unknown[]).push(childVal);
      } else {
        result[tagName] = childVal;
      }
    }

    if (!matchedAny) {
      return parseScalarValue(unescapeHtmlEntities(trimmed));
    }
    return result;
  };

  const parsed = parseChildren(cleaned);
  if (
    parsed &&
    typeof parsed === 'object' &&
    !Array.isArray(parsed) &&
    Object.keys(parsed).length === 1 &&
    'root' in (parsed as Record<string, unknown>)
  ) {
    return (parsed as Record<string, unknown>).root;
  }
  return parsed;
}

export function serializeDataToXml(value: unknown): string {
  const serializeNode = (tag: string, val: unknown, indent: number): string => {
    const pad = '  '.repeat(indent);
    const safeTag = tag.replace(/[^A-Za-z0-9_:-]/g, '_') || 'item';
    if (val === null || val === undefined) {
      return `${pad}<${safeTag}/>`;
    }
    if (Array.isArray(val)) {
      return val.map((item) => serializeNode(safeTag, item, indent)).join('\n');
    }
    if (typeof val === 'object') {
      const entries = Object.entries(val as Record<string, unknown>);
      if (entries.length === 0) return `${pad}<${safeTag}/>`;
      const children = entries
        .filter(([k]) => !k.startsWith('@'))
        .map(([k, v]) => serializeNode(k, v, indent + 1))
        .join('\n');
      return `${pad}<${safeTag}>\n${children}\n${pad}</${safeTag}>`;
    }
    return `${pad}<${safeTag}>${escapeHtml(String(val))}</${safeTag}>`;
  };

  const body = Array.isArray(value)
    ? value.map((item) => serializeNode('item', item, 1)).join('\n')
    : value && typeof value === 'object'
      ? Object.entries(value as Record<string, unknown>)
          .map(([k, v]) => serializeNode(k, v, 1))
          .join('\n')
      : serializeNode('value', value, 1);

  return `<?xml version="1.0" encoding="UTF-8"?>\n<root>\n${body}\n</root>\n`;
}

export function convertDataFormatText(
  inputText: string,
  sourceFormat: string,
  targetFormat: string
): string {
  const src = sourceFormat.toLowerCase();
  const dst = targetFormat.toLowerCase();

  let parsed: unknown;
  if (src === 'json') parsed = JSON.parse(inputText);
  else if (src === 'yaml' || src === 'yml') parsed = parseYaml(inputText);
  else if (src === 'toml') parsed = parseToml(inputText);
  else if (src === 'csv') parsed = parseDelimitedTable(inputText, ',');
  else if (src === 'tsv') parsed = parseDelimitedTable(inputText, '\t');
  else if (src === 'xml') parsed = parseXmlToData(inputText);
  else throw new Error(`unsupported source data format: ${sourceFormat}`);

  if (dst === 'json') return JSON.stringify(parsed, null, 2) + '\n';
  if (dst === 'yaml' || dst === 'yml') return serializeYaml(parsed) + '\n';
  if (dst === 'toml') return serializeToml(parsed);
  if (dst === 'csv') return serializeDelimitedTable(parsed, ',');
  if (dst === 'tsv') return serializeDelimitedTable(parsed, '\t');
  if (dst === 'xml') return serializeDataToXml(parsed);
  throw new Error(`unsupported target data format: ${targetFormat}`);
}

/* ============================================================================
 * 8. Archives (ZIP, TAR, TAR.GZ, GZ — Inspect, Extract, Repackage)
 * ========================================================================== */

export async function createZipArchive(entries: ArchiveEntryData[]): Promise<Uint8Array> {
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  const encoder = new TextEncoder();
  let localOffset = 0;

  for (const entry of entries) {
    const cleanPath = entry.path.replace(/^\/+/, '');
    const nameBytes = encoder.encode(cleanPath);
    const rawData = entry.data;
    const crc = crc32(rawData);

    const compressed = await compressStreamBytes(rawData, 'deflate-raw');
    const useDeflate = compressed.byteLength < rawData.byteLength;
    const payload = useDeflate ? compressed : rawData;
    const method = useDeflate ? 8 : 0;

    // Local file header (30 bytes + filename)
    const lfh = new Uint8Array(30 + nameBytes.byteLength);
    writeU32LE(lfh, 0, 0x04034b50);
    writeU16LE(lfh, 4, 20); // version needed
    writeU16LE(lfh, 6, 0x0800); // UTF-8 flag
    writeU16LE(lfh, 8, method);
    writeU16LE(lfh, 10, 0);
    writeU16LE(lfh, 12, 0x21);
    writeU32LE(lfh, 14, crc);
    writeU32LE(lfh, 18, payload.byteLength);
    writeU32LE(lfh, 22, rawData.byteLength);
    writeU16LE(lfh, 26, nameBytes.byteLength);
    writeU16LE(lfh, 28, 0);
    lfh.set(nameBytes, 30);

    localParts.push(lfh, payload);

    // Central directory header (46 bytes + filename)
    const cdh = new Uint8Array(46 + nameBytes.byteLength);
    writeU32LE(cdh, 0, 0x02014b50);
    writeU16LE(cdh, 4, 20);
    writeU16LE(cdh, 6, 20);
    writeU16LE(cdh, 8, 0x0800);
    writeU16LE(cdh, 10, method);
    writeU16LE(cdh, 12, 0);
    writeU16LE(cdh, 14, 0x21);
    writeU32LE(cdh, 16, crc);
    writeU32LE(cdh, 20, payload.byteLength);
    writeU32LE(cdh, 24, rawData.byteLength);
    writeU16LE(cdh, 28, nameBytes.byteLength);
    writeU16LE(cdh, 30, 0);
    writeU16LE(cdh, 32, 0);
    writeU16LE(cdh, 34, 0);
    writeU16LE(cdh, 36, 0);
    writeU32LE(cdh, 38, 0);
    writeU32LE(cdh, 42, localOffset);
    cdh.set(nameBytes, 46);
    centralParts.push(cdh);

    localOffset += lfh.byteLength + payload.byteLength;
  }

  const centralDir = concatUint8Arrays(...centralParts);
  const eocd = new Uint8Array(22);
  writeU32LE(eocd, 0, 0x06054b50);
  writeU16LE(eocd, 4, 0);
  writeU16LE(eocd, 6, 0);
  writeU16LE(eocd, 8, entries.length);
  writeU16LE(eocd, 10, entries.length);
  writeU32LE(eocd, 12, centralDir.byteLength);
  writeU32LE(eocd, 16, localOffset);
  writeU16LE(eocd, 20, 0);

  return concatUint8Arrays(...localParts, centralDir, eocd);
}

export async function extractZipEntries(zipBytes: Uint8Array): Promise<ArchiveEntryData[]> {
  if (
    zipBytes.byteLength < 22 ||
    zipBytes[0] !== 0x50 ||
    zipBytes[1] !== 0x4b
  ) {
    throw new Error('invalid zip header');
  }

  // Locate EOCD signature 0x06054b50 from end
  let eocdOffset = -1;
  const minSearch = Math.max(0, zipBytes.byteLength - 65557);
  for (let i = zipBytes.byteLength - 22; i >= minSearch; i--) {
    if (readU32LE(zipBytes, i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  const entries: ArchiveEntryData[] = [];
  const decoder = new TextDecoder();

  if (eocdOffset !== -1) {
    const totalEntries = readU16LE(zipBytes, eocdOffset + 10);
    let cdOffset = readU32LE(zipBytes, eocdOffset + 16);

    for (let i = 0; i < totalEntries && cdOffset + 46 <= zipBytes.byteLength; i++) {
      if (readU32LE(zipBytes, cdOffset) !== 0x02014b50) break;
      const method = readU16LE(zipBytes, cdOffset + 10);
      const compSize = readU32LE(zipBytes, cdOffset + 20);
      const nameLen = readU16LE(zipBytes, cdOffset + 28);
      const extraLen = readU16LE(zipBytes, cdOffset + 30);
      const commentLen = readU16LE(zipBytes, cdOffset + 32);
      const lfhOffset = readU32LE(zipBytes, cdOffset + 42);
      const name = decoder.decode(zipBytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
      cdOffset += 46 + nameLen + extraLen + commentLen;

      if (name.endsWith('/')) continue;
      if (lfhOffset + 30 > zipBytes.byteLength) continue;
      const lfhNameLen = readU16LE(zipBytes, lfhOffset + 26);
      const lfhExtraLen = readU16LE(zipBytes, lfhOffset + 28);
      const dataStart = lfhOffset + 30 + lfhNameLen + lfhExtraLen;
      const compSlice = zipBytes.subarray(dataStart, dataStart + compSize);

      let data: Uint8Array;
      if (method === 0) {
        data = compSlice.slice();
      } else if (method === 8) {
        data = await decompressStreamBytes(compSlice, 'deflate-raw');
      } else {
        throw new Error(`unsupported zip compression method: ${method}`);
      }
      entries.push({ path: name, data });
    }
    return entries;
  }

  // Fallback sequential LFH scan
  let offset = 0;
  while (offset + 30 <= zipBytes.byteLength) {
    if (readU32LE(zipBytes, offset) !== 0x04034b50) break;
    const method = readU16LE(zipBytes, offset + 8);
    const compSize = readU32LE(zipBytes, offset + 18);
    const nameLen = readU16LE(zipBytes, offset + 26);
    const extraLen = readU16LE(zipBytes, offset + 28);
    const name = decoder.decode(zipBytes.subarray(offset + 30, offset + 30 + nameLen));
    const dataStart = offset + 30 + nameLen + extraLen;
    const compSlice = zipBytes.subarray(dataStart, dataStart + compSize);
    offset = dataStart + compSize;

    if (name.endsWith('/')) continue;
    const data =
      method === 0
        ? compSlice.slice()
        : await decompressStreamBytes(compSlice, 'deflate-raw');
    entries.push({ path: name, data });
  }
  return entries;
}

export function createTarArchive(entries: ArchiveEntryData[]): Uint8Array {
  const blocks: Uint8Array[] = [];
  const encoder = new TextEncoder();

  const writeOctal = (target: Uint8Array, offset: number, length: number, val: number) => {
    const str = val.toString(8).padStart(length - 1, '0');
    for (let i = 0; i < length - 1 && i < str.length; i++) {
      target[offset + i] = str.charCodeAt(i);
    }
    target[offset + length - 1] = 0;
  };

  for (const entry of entries) {
    const header = new Uint8Array(512);
    const cleanName = entry.path.replace(/^\/+/, '').slice(0, 99);
    encoder.encodeInto(cleanName, header.subarray(0, 100));
    writeOctal(header, 100, 8, 0o644);
    writeOctal(header, 108, 8, 0);
    writeOctal(header, 116, 8, 0);
    writeOctal(header, 124, 12, entry.data.byteLength);
    writeOctal(header, 136, 12, Math.floor(Date.now() / 1000));
    // Pre-fill checksum field [148..156] with spaces
    for (let i = 148; i < 156; i++) header[i] = 0x20;
    header[156] = 0x30; // '0' normal file
    encoder.encodeInto('ustar', header.subarray(257, 262));
    header[263] = 0x30;
    header[264] = 0x30;

    let sum = 0;
    for (let i = 0; i < 512; i++) sum += header[i];
    const chkOctal = sum.toString(8).padStart(6, '0');
    for (let i = 0; i < 6; i++) header[148 + i] = chkOctal.charCodeAt(i);
    header[154] = 0;
    header[155] = 0x20;

    blocks.push(header);
    const paddedSize = Math.ceil(entry.data.byteLength / 512) * 512;
    const dataBlock = new Uint8Array(paddedSize);
    dataBlock.set(entry.data, 0);
    blocks.push(dataBlock);
  }

  // Two 512-byte zero blocks at end of TAR
  blocks.push(new Uint8Array(1024));
  return concatUint8Arrays(...blocks);
}

export function extractTarEntries(tarBytes: Uint8Array): ArchiveEntryData[] {
  const entries: ArchiveEntryData[] = [];
  const decoder = new TextDecoder();
  let offset = 0;

  while (offset + 512 <= tarBytes.byteLength) {
    const header = tarBytes.subarray(offset, offset + 512);
    let allZero = true;
    for (let i = 0; i < 512; i++) {
      if (header[i] !== 0) {
        allZero = false;
        break;
      }
    }
    if (allZero) break;

    let nameEnd = 0;
    while (nameEnd < 100 && header[nameEnd] !== 0) nameEnd++;
    const name = decoder.decode(header.subarray(0, nameEnd)).trim();

    let sizeStr = '';
    for (let i = 124; i < 136; i++) {
      if (header[i] === 0 || header[i] === 0x20) continue;
      sizeStr += String.fromCharCode(header[i]);
    }
    const size = parseInt(sizeStr || '0', 8) || 0;
    const typeFlag = header[156];
    offset += 512;

    if (name && (typeFlag === 0 || typeFlag === 0x30) && !name.endsWith('/')) {
      entries.push({
        path: name,
        data: tarBytes.slice(offset, offset + size),
      });
    }
    offset += Math.ceil(size / 512) * 512;
  }

  return entries;
}

export async function createTarGzArchive(entries: ArchiveEntryData[]): Promise<Uint8Array> {
  const tar = createTarArchive(entries);
  return compressStreamBytes(tar, 'gzip');
}

export async function extractArchiveEntries(
  archiveBytes: Uint8Array,
  filename: string
): Promise<ArchiveEntryData[]> {
  const ext = normalizeExtension(filename);
  if (
    ext === 'zip' ||
    (archiveBytes.byteLength >= 4 &&
      archiveBytes[0] === 0x50 &&
      archiveBytes[1] === 0x4b &&
      archiveBytes[2] === 0x03 &&
      archiveBytes[3] === 0x04)
  ) {
    return extractZipEntries(archiveBytes);
  }

  if (
    ext === 'tar.gz' ||
    ext === 'tgz' ||
    ext === 'gz' ||
    (archiveBytes.byteLength >= 2 && archiveBytes[0] === 0x1f && archiveBytes[1] === 0x8b)
  ) {
    const gunzipped = await decompressStreamBytes(archiveBytes, 'gzip');
    // Check if inner stream is a TAR archive (ustar magic at offset 257 or valid 512-byte header)
    const isTar =
      ext === 'tar.gz' ||
      ext === 'tgz' ||
      (gunzipped.byteLength >= 512 &&
        gunzipped[257] === 0x75 &&
        gunzipped[258] === 0x73 &&
        gunzipped[259] === 0x74 &&
        gunzipped[260] === 0x61 &&
        gunzipped[261] === 0x72);
    if (isTar) {
      return extractTarEntries(gunzipped);
    }
    const innerName = filename.replace(/\.gz$/i, '') || 'decompressed.bin';
    return [{ path: innerName, data: gunzipped }];
  }

  if (ext === 'tar') {
    return extractTarEntries(archiveBytes);
  }

  throw new Error(`unsupported archive format: ${ext}`);
}

export async function inspectArchiveBytes(
  archiveBytes: Uint8Array,
  filename: string
): Promise<ArchiveEntryInfo[]> {
  const entries = await extractArchiveEntries(archiveBytes, filename);
  return entries.map((e) => ({
    path: e.path,
    size: e.data.byteLength,
    compressedSize: e.data.byteLength,
    sha256: bytesToHex(sha256(e.data)),
  }));
}

/* ============================================================================
 * 9. Subtitles (SRT, VTT, ASS <-> SRT, VTT + Time Shift Offset)
 * ========================================================================== */

function parseTimestampToMs(ts: string): number {
  const clean = ts.trim().replace(',', '.');
  const parts = clean.split(':');
  if (parts.length === 3) {
    const h = parseInt(parts[0], 10) || 0;
    const m = parseInt(parts[1], 10) || 0;
    const s = parseFloat(parts[2]) || 0;
    return Math.round((h * 3600 + m * 60 + s) * 1000);
  }
  if (parts.length === 2) {
    const m = parseInt(parts[0], 10) || 0;
    const s = parseFloat(parts[1]) || 0;
    return Math.round((m * 60 + s) * 1000);
  }
  return 0;
}

function formatMsTimestamp(ms: number, sep: ',' | '.'): string {
  const clamped = Math.max(0, Math.round(ms));
  const h = Math.floor(clamped / 3600000);
  const m = Math.floor((clamped % 3600000) / 60000);
  const s = Math.floor((clamped % 60000) / 1000);
  const millis = clamped % 1000;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}${sep}${millis.toString().padStart(3, '0')}`;
}

export function parseSubtitles(text: string, sourceFormat?: string): SubtitleCue[] {
  const norm = text.replace(/\r\n/g, '\n').trim();
  const fmt = (sourceFormat || '').toLowerCase();

  if (fmt === 'ass' || fmt === 'ssa' || /^\[Script Info\]/im.test(norm)) {
    const cues: SubtitleCue[] = [];
    for (const line of norm.split('\n')) {
      const m = line.match(/^Dialogue:\s*[^,]*,([^,]+),([^,]+),[^,]*,[^,]*,[^,]*,[^,]*,[^,]*,[^,]*,(.*)$/i);
      if (m) {
        const startMs = parseTimestampToMs(m[1]);
        const endMs = parseTimestampToMs(m[2]);
        const cueText = m[3]
          .replace(/\{[^}]*\}/g, '')
          .replace(/\\N/g, '\n')
          .replace(/\\n/g, '\n')
          .trim();
        if (cueText) {
          cues.push({ startMs, endMs, text: cueText });
        }
      }
    }
    return cues;
  }

  const blocks = norm
    .replace(/^WEBVTT[^\n]*\n*/i, '')
    .split(/\n{2,}/);
  const cues: SubtitleCue[] = [];

  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;
    let timeLineIdx = 0;
    if (!lines[0].includes('-->') && lines.length > 1 && lines[1].includes('-->')) {
      timeLineIdx = 1;
    }
    const timeLine = lines[timeLineIdx];
    const arrowIdx = timeLine.indexOf('-->');
    if (arrowIdx === -1) continue;
    const startStr = timeLine.slice(0, arrowIdx).trim();
    const endStr = timeLine
      .slice(arrowIdx + 3)
      .trim()
      .split(/\s+/)[0];
    const cueText = lines.slice(timeLineIdx + 1).join('\n').trim();
    if (cueText) {
      cues.push({
        startMs: parseTimestampToMs(startStr),
        endMs: parseTimestampToMs(endStr),
        text: cueText,
      });
    }
  }
  return cues;
}

export function shiftSubtitleCues(cues: SubtitleCue[], offsetMs = 0): SubtitleCue[] {
  if (!offsetMs) return cues;
  return cues.map((c) => ({
    startMs: Math.max(0, c.startMs + offsetMs),
    endMs: Math.max(0, c.endMs + offsetMs),
    text: c.text,
  }));
}

export function formatSubtitlesSrt(cues: SubtitleCue[]): string {
  return (
    cues
      .map(
        (c, i) =>
          `${i + 1}\n${formatMsTimestamp(c.startMs, ',')} --> ${formatMsTimestamp(c.endMs, ',')}\n${c.text}`
      )
      .join('\n\n') + '\n'
  );
}

export function formatSubtitlesVtt(cues: SubtitleCue[]): string {
  const body = cues
    .map(
      (c) =>
        `${formatMsTimestamp(c.startMs, '.')} --> ${formatMsTimestamp(c.endMs, '.')}\n${c.text}`
    )
    .join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}

export function convertSubtitlesText(
  inputText: string,
  sourceFormat: string,
  targetFormat: 'srt' | 'vtt',
  offsetMs = 0
): string {
  const parsed = parseSubtitles(inputText, sourceFormat);
  const shifted = shiftSubtitleCues(parsed, offsetMs);
  return targetFormat === 'vtt' ? formatSubtitlesVtt(shifted) : formatSubtitlesSrt(shifted);
}

/* ============================================================================
 * 10. Hashes & Encodings (SHA-256, SHA-512, BLAKE3, Base64, Hex)
 * ========================================================================== */

export function computeHashOrEncoding(
  bytes: Uint8Array,
  target: 'sha256' | 'sha512' | 'blake3' | 'base64' | 'hex'
): string {
  switch (target) {
    case 'sha256':
      return bytesToHex(sha256(bytes));
    case 'sha512':
      return bytesToHex(sha512(bytes));
    case 'blake3':
      return bytesToHex(blake3(bytes));
    case 'hex':
      return bytesToHex(bytes);
    case 'base64': {
      if (typeof Buffer !== 'undefined') {
        return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
      }
      let bin = '';
      const chunk = 0x8000;
      for (let i = 0; i < bytes.byteLength; i += chunk) {
        bin += String.fromCharCode(...bytes.subarray(i, Math.min(bytes.byteLength, i + chunk)));
      }
      return btoa(bin);
    }
  }
}

/* ============================================================================
 * 11. Unified Non-DOM Worker Entrypoint (runs in Web Worker or Node)
 * ========================================================================== */

export async function decodePureImageToRgba(
  bytes: Uint8Array,
  ext: string
): Promise<RgbaImage> {
  if (ext === 'png') return decodePngToRgba(bytes);
  if (ext === 'bmp') return decodeBmpToRgba(bytes);
  if (ext === 'gif') return decodeGifToRgba(bytes);
  if (ext === 'ico') return decodeIcoToRgba(bytes);
  if (ext === 'tiff' || ext === 'tif') return decodeTiffToRgba(bytes);
  throw new Error(`pure-ts image decoder requires browser bitmap decode for ${ext}`);
}

export async function encodeRgbaToTarget(
  image: RgbaImage,
  targetFormat: string,
  options?: ConvertJobOptions
): Promise<Uint8Array> {
  let working = image;
  if (options?.maxDimension && options.maxDimension > 0) {
    const maxDim = Math.max(image.width, image.height);
    if (maxDim > options.maxDimension) {
      const scale = options.maxDimension / maxDim;
      working = resizeRgbaImage(image, image.width * scale, image.height * scale);
    }
  }

  const fmt = targetFormat.toLowerCase();
  if (fmt === 'png') return encodePngRgba(working);
  if (fmt === 'bmp') return encodeBmpRgba(working);
  if (fmt === 'gif') return encodeGifRgba([working]);
  if (fmt === 'ico') return encodeIcoMultiSize(working, [16, 32, 48]);
  if (fmt === 'pdf') {
    return imagesToPdf([working], {
      stripMetadata: options?.stripMetadata ?? true,
      rotateDegrees: options?.pdfRotateDegrees,
    });
  }
  throw new Error(`canvas encoder required for ${targetFormat}`);
}

export async function runConverterJobInWorker(
  inputBytes: Uint8Array,
  inputFilename: string,
  inputMimeType: string,
  options: ConvertJobOptions,
  decodedRgbaOverride?: RgbaImage
): Promise<ConvertedOutput> {
  assertWithinMemoryGuard(inputBytes.byteLength, inputFilename);

  const detected = detectConverterInput(inputFilename, inputMimeType, inputBytes.subarray(0, 16));
  const target = options.targetFormat.toLowerCase();
  const outName = buildOutputFilename(inputFilename, target);
  const outMime = getTargetMimeType(target);
  const stripMeta = options.stripMetadata ?? true;

  // 1. Hashes & encodings work for any file
  if (
    target === 'sha256' ||
    target === 'sha512' ||
    target === 'blake3' ||
    target === 'base64' ||
    target === 'hex'
  ) {
    const digest = computeHashOrEncoding(inputBytes, target);
    const encoded = new TextEncoder().encode(digest + '\n');
    return {
      filename: outName,
      mimeType: 'text/plain',
      bytes: encoded,
      textPreview: digest,
    };
  }

  // 2. Data formats
  if (detected.category === 'data') {
    const textIn = new TextDecoder().decode(inputBytes);
    const convertedText = convertDataFormatText(textIn, detected.extension, target);
    return {
      filename: outName,
      mimeType: outMime,
      bytes: new TextEncoder().encode(convertedText),
      textPreview: convertedText.slice(0, 500),
    };
  }

  // 3. Subtitles
  if (detected.category === 'subtitle' && (target === 'srt' || target === 'vtt')) {
    const textIn = new TextDecoder().decode(inputBytes);
    const subOut = convertSubtitlesText(
      textIn,
      detected.extension,
      target,
      options.subtitleOffsetMs || 0
    );
    return {
      filename: outName,
      mimeType: outMime,
      bytes: new TextEncoder().encode(subOut),
      textPreview: subOut.slice(0, 500),
    };
  }

  // 4. Documents (md, html, txt, docx -> html, md, txt, pdf)
  if (detected.category === 'document') {
    let baseMd = '';
    let baseHtml = '';
    let baseTxt = '';

    if (detected.extension === 'docx') {
      baseMd = await docxBytesToMarkdown(inputBytes);
      baseHtml = markdownToHtml(baseMd);
      baseTxt = markdownToText(baseMd);
    } else if (detected.extension === 'md') {
      baseMd = new TextDecoder().decode(inputBytes);
      baseHtml = markdownToHtml(baseMd);
      baseTxt = markdownToText(baseMd);
    } else if (detected.extension === 'html') {
      const rawHtml = new TextDecoder().decode(inputBytes);
      baseHtml = sanitizeHtmlDocument(rawHtml);
      baseMd = htmlToMarkdown(baseHtml);
      baseTxt = htmlToText(baseHtml);
    } else {
      baseTxt = new TextDecoder().decode(inputBytes);
      baseMd = baseTxt;
      baseHtml = markdownToHtml(baseTxt);
    }

    if (target === 'html') {
      return {
        filename: outName,
        mimeType: 'text/html',
        bytes: new TextEncoder().encode(baseHtml),
        textPreview: baseHtml.slice(0, 500),
      };
    }
    if (target === 'md') {
      return {
        filename: outName,
        mimeType: 'text/markdown',
        bytes: new TextEncoder().encode(baseMd),
        textPreview: baseMd.slice(0, 500),
      };
    }
    if (target === 'txt') {
      return {
        filename: outName,
        mimeType: 'text/plain',
        bytes: new TextEncoder().encode(baseTxt),
        textPreview: baseTxt.slice(0, 500),
      };
    }
    if (target === 'pdf') {
      const pdfBytes = textToPdf(baseTxt, {
        stripMetadata: stripMeta,
        rotateDegrees: options.pdfRotateDegrees,
      });
      return {
        filename: outName,
        mimeType: 'application/pdf',
        bytes: pdfBytes,
      };
    }
  }

  // 5. PDF category
  if (detected.category === 'pdf') {
    if (target === 'txt') {
      const txt = await extractPdfText(inputBytes);
      return {
        filename: outName,
        mimeType: 'text/plain',
        bytes: new TextEncoder().encode(txt),
        textPreview: txt.slice(0, 500),
      };
    }
    if (target === 'pdf') {
      const transformed = await transformPdf(inputBytes, {
        stripMetadata: stripMeta,
        rotateDegrees: options.pdfRotateDegrees,
        pageRange: options.pdfPageRange,
      });
      return {
        filename: outName,
        mimeType: 'application/pdf',
        bytes: transformed,
      };
    }
    if (decodedRgbaOverride && (target === 'png' || target === 'jpg' || target === 'webp')) {
      const outBytes = await encodeRgbaToTarget(decodedRgbaOverride, target === 'jpg' ? 'png' : target, options);
      return {
        filename: outName,
        mimeType: outMime,
        bytes: outBytes,
      };
    }
  }

  // 6. Archives
  if (detected.category === 'archive') {
    const entries = await extractArchiveEntries(inputBytes, inputFilename);
    const infoList: ArchiveEntryInfo[] = entries.map((e) => ({
      path: e.path,
      size: e.data.byteLength,
      compressedSize: e.data.byteLength,
      sha256: bytesToHex(sha256(e.data)),
    }));

    if (target === 'json') {
      const jsonText = JSON.stringify({ archive: inputFilename, entries: infoList }, null, 2) + '\n';
      return {
        filename: outName,
        mimeType: 'application/json',
        bytes: new TextEncoder().encode(jsonText),
        textPreview: jsonText.slice(0, 500),
        archiveEntries: infoList,
      };
    }
    if (target === 'zip') {
      const zipOut = await createZipArchive(entries);
      return {
        filename: outName,
        mimeType: 'application/zip',
        bytes: zipOut,
        archiveEntries: infoList,
      };
    }
    if (target === 'tar') {
      const tarOut = createTarArchive(entries);
      return {
        filename: outName,
        mimeType: 'application/x-tar',
        bytes: tarOut,
        archiveEntries: infoList,
      };
    }
    if (target === 'tar.gz') {
      const tgzOut = await createTarGzArchive(entries);
      return {
        filename: outName,
        mimeType: 'application/gzip',
        bytes: tgzOut,
        archiveEntries: infoList,
      };
    }
  }

  // 7. Audio WAV pure-TS path
  if (detected.extension === 'wav' && target === 'wav') {
    const wavIn = decodeWavPcm(inputBytes);
    const wavOut = encodeWavPcm(wavIn, {
      targetSampleRate: options.audioSampleRate,
      trimStartSec: options.trimStartSec,
      trimEndSec: options.trimEndSec,
    });
    return {
      filename: outName,
      mimeType: 'audio/wav',
      bytes: wavOut,
    };
  }

  // 8. Images
  if (detected.category === 'image') {
    // Fast lossless metadata-strip path when source and target match
    if (
      !options.maxDimension &&
      stripMeta &&
      ((detected.extension === 'jpg' && target === 'jpg') ||
        (detected.extension === 'png' && target === 'png') ||
        (detected.extension === 'webp' && target === 'webp'))
    ) {
      const stripped =
        target === 'jpg'
          ? stripJpegMetadata(inputBytes)
          : target === 'png'
            ? stripPngMetadata(inputBytes)
            : stripWebpMetadata(inputBytes);
      return {
        filename: outName,
        mimeType: outMime,
        bytes: stripped,
      };
    }

    const rgba =
      decodedRgbaOverride || (await decodePureImageToRgba(inputBytes, detected.extension));
    const encoded = await encodeRgbaToTarget(rgba, target, options);
    return {
      filename: outName,
      mimeType: outMime,
      bytes: encoded,
    };
  }

  // 9. Wrap arbitrary binary into zip or tar.gz if requested
  if (target === 'zip') {
    const z = await createZipArchive([{ path: inputFilename, data: inputBytes }]);
    return { filename: outName, mimeType: 'application/zip', bytes: z };
  }
  if (target === 'tar.gz') {
    const tgz = await createTarGzArchive([{ path: inputFilename, data: inputBytes }]);
    return { filename: outName, mimeType: 'application/gzip', bytes: tgz };
  }

  throw new Error(`conversion from ${detected.extension} to ${target} is not supported`);
}
