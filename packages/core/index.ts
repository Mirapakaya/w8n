// SPDX-License-Identifier: MIT
/**
 * @w8n/core — Post-quantum hybrid cryptography, authenticated STREAM chunked AEAD,
 * group-key hash ratchet, traffic-analysis padding, and Proof-of-Work primitives.
 * Operated by Phireox Technologies Pvt Ltd.
 *
 * Primitives:
 * - KEM: X-Wing (ML-KEM-768 + X25519 hybrid, IETF draft-connolly-cfrg-xwing-kem, SHA3-256 combiner)
 * - AEAD: XChaCha20-Poly1305 (256-bit keys, 192-bit / 24-byte random nonces)
 * - KDF: HKDF-SHA-256 with domain labels ("w8n/v1/...") & Argon2id (64 MiB, t=3, p=1)
 * - Envelope: 1-byte version prefix 0x01
 */

import { ml_kem768_x25519 } from '@noble/post-quantum/hybrid.js';
import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
import { x25519 } from '@noble/curves/ed25519.js';
import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { sha3_256, shake256 } from '@noble/hashes/sha3.js';
import { hkdf } from '@noble/hashes/hkdf.js';
import { hmac } from '@noble/hashes/hmac.js';
import { argon2id, argon2idAsync } from '@noble/hashes/argon2.js';

export const W8N_ENVELOPE_VERSION = 0x01;

export const W8N_MODE_SYMMETRIC = 0x01;
export const W8N_MODE_XWING_SEALED = 0x02;
export const W8N_MODE_STREAM = 0x03;
export const W8N_MODE_MEET_FRAME = 0x05;

export const W8N_FLAG_PADDED = 0x01;
export const W8N_FLAG_PASSPHRASE_ARGON2ID = 0x02;

export const XWING_PUBLIC_KEY_BYTES = 1216; // 1184 (ML-KEM-768 pk) + 32 (X25519 pk)
export const XWING_SECRET_KEY_BYTES = 32; // 32-byte X-Wing seed
export const XWING_CIPHERTEXT_BYTES = 1120; // 1088 (ML-KEM-768 ct) + 32 (X25519 eph pk)
export const XWING_SHARED_SECRET_BYTES = 32;

export const XCHACHA_KEY_BYTES = 32;
export const XCHACHA_NONCE_BYTES = 24;
export const XCHACHA_TAG_BYTES = 16;

export const STREAM_CHUNK_SIZE = 1024 * 1024; // 1 MiB chunks
export const STREAM_PREFIX_BYTES = 19; // 19B prefix + 4B counter + 1B last-chunk flag = 24B nonce

export const ARGON2ID_DEFAULT_M_KIB = 65536; // 64 MiB in KiB
export const ARGON2ID_DEFAULT_T = 3;
export const ARGON2ID_DEFAULT_P = 1;

// Official IETF X-Wing label: `\.//^\` (bytes: 5c 2e 2f 2f 5e 5c)
export const XWING_LABEL_BYTES = new Uint8Array([0x5c, 0x2e, 0x2f, 0x2f, 0x5e, 0x5c]);

const W8NZ_MAGIC = new Uint8Array([0x57, 0x38, 0x4e, 0x5a]); // "W8NZ"
const W8NZ_FLAG_GZIP = 0x01;
const W8NZ_FLAG_RAW = 0x00;

const PADDING_BUCKETS = [256, 1024, 4096, 16384] as const;
const PADDING_LARGE_MULTIPLE = 65536; // 64 KiB

function getWebCrypto(): Crypto {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    return globalThis.crypto;
  }
  throw new Error('WebCrypto CSPRNG (crypto.getRandomValues) is required');
}

export function getRandomBytes(length: number): Uint8Array {
  if (!Number.isInteger(length) || length < 0) {
    throw new RangeError('Invalid random byte length');
  }
  const out = new Uint8Array(length);
  const cryptoObj = getWebCrypto();
  const maxChunk = 65536;
  for (let offset = 0; offset < length; offset += maxChunk) {
    const end = Math.min(length, offset + maxChunk);
    cryptoObj.getRandomValues(out.subarray(offset, end));
  }
  return out;
}

export function concatUint8Arrays(...arrays: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const arr of arrays) {
    total += arr.byteLength;
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const arr of arrays) {
    out.set(arr, offset);
    offset += arr.byteLength;
  }
  return out;
}

export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.byteLength !== b.byteLength) return false;
  let diff = 0;
  for (let i = 0; i < a.byteLength; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function writeUint32BE(target: Uint8Array, offset: number, value: number): void {
  target[offset] = (value >>> 24) & 0xff;
  target[offset + 1] = (value >>> 16) & 0xff;
  target[offset + 2] = (value >>> 8) & 0xff;
  target[offset + 3] = value & 0xff;
}

function readUint32BE(source: Uint8Array, offset: number): number {
  return (
    ((source[offset] << 24) |
      (source[offset + 1] << 16) |
      (source[offset + 2] << 8) |
      source[offset + 3]) >>>
    0
  );
}

export function randomShortCode(length = 6): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const bytes = getRandomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.byteLength; i += chunk) {
    const sub = bytes.subarray(i, Math.min(bytes.byteLength, i + chunk));
    binary += String.fromCharCode(...sub);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function base64UrlToBytes(b64url: string): Uint8Array {
  if (typeof b64url !== 'string' || b64url.length === 0) {
    throw new Error('Empty base64url input');
  }
  if (!/^[A-Za-z0-9\-_]+=*$/.test(b64url)) {
    throw new Error('Malformed base64url characters');
  }
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const mod = padded.length % 4;
  if (mod === 1) {
    throw new Error('Invalid base64url length');
  }
  const padLen = (4 - mod) % 4;
  const full = padded + '='.repeat(padLen);
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(full, 'base64'));
  }
  const binary = atob(full);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function bytesToHex(bytes: Uint8Array): string {
  let hex = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  if (clean.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(clean)) {
    throw new Error('Invalid hex string');
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.byteLength; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export async function sha256Bytes(input: Uint8Array): Promise<Uint8Array> {
  return sha256(input);
}

export async function sha256Hex(input: Uint8Array | string): Promise<string> {
  const data = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  return bytesToHex(sha256(data));
}

/**
 * Traffic-analysis hardening: round stored created_at / expires_at timestamps to the nearest minute.
 */
export function roundTimestampToMinute(timestampMs = Date.now()): number {
  return Math.round(timestampMs / 60_000) * 60_000;
}

/**
 * Compute target bucket size: 256 B, 1 KiB, 4 KiB, 16 KiB, then 64 KiB multiples.
 */
export function computePaddingBucket(payloadBytesLength: number): number {
  if (!Number.isInteger(payloadBytesLength) || payloadBytesLength < 0) {
    throw new RangeError('Invalid payload length for bucket calculation');
  }
  const required = payloadBytesLength + 4; // 4-byte uint32BE length prefix
  for (const bucket of PADDING_BUCKETS) {
    if (required <= bucket) {
      return bucket;
    }
  }
  return Math.ceil(required / PADDING_LARGE_MULTIPLE) * PADDING_LARGE_MULTIPLE;
}

/**
 * Pad plaintext to bucketed sizes (256 B, 1 KiB, 4 KiB, 16 KiB, then 64 KiB multiples)
 * with a 4-byte big-endian length header and zero-verified padding.
 */
export function padToBucket(plainBytes: Uint8Array): Uint8Array {
  const bucketSize = computePaddingBucket(plainBytes.byteLength);
  const out = new Uint8Array(bucketSize);
  writeUint32BE(out, 0, plainBytes.byteLength);
  out.set(plainBytes, 4);
  return out;
}

export function unpadFromBucket(paddedBytes: Uint8Array): Uint8Array {
  if (paddedBytes.byteLength < 256) {
    throw new Error('Malformed padded payload: smaller than minimum 256-byte bucket');
  }
  const declaredLen = readUint32BE(paddedBytes, 0);
  const expectedBucket = computePaddingBucket(declaredLen);
  if (paddedBytes.byteLength !== expectedBucket) {
    throw new Error('Malformed padded payload: bucket size mismatch');
  }
  if (4 + declaredLen > paddedBytes.byteLength) {
    throw new Error('Malformed padded payload: length prefix exceeds bucket');
  }
  let nonZeroPad = 0;
  for (let i = 4 + declaredLen; i < paddedBytes.byteLength; i++) {
    nonZeroPad |= paddedBytes[i];
  }
  if (nonZeroPad !== 0) {
    throw new Error('Malformed padded payload: non-zero padding bytes');
  }
  return paddedBytes.slice(4, 4 + declaredLen);
}

/**
 * HKDF-SHA-256 key derivation with mandatory "w8n/v1/..." domain separation labels.
 */
export function deriveSubkey(
  ikm: Uint8Array,
  domainLabel: string,
  salt?: Uint8Array,
  length = 32
): Uint8Array {
  if (!domainLabel.startsWith('w8n/v1/')) {
    throw new Error(`Invalid HKDF domain label "${domainLabel}": must start with "w8n/v1/"`);
  }
  if (ikm.byteLength < 16) {
    throw new Error('HKDF input key material must be at least 16 bytes');
  }
  const info = new TextEncoder().encode(domainLabel);
  return hkdf(sha256, ikm, salt, info, length);
}

/**
 * Argon2id passphrase derivation (defaults: 64 MiB / 65536 KiB, t = 3, p = 1).
 */
export interface Argon2idParams {
  m?: number; // memory in KiB (default 65536 = 64 MiB)
  t?: number; // iterations (default 3)
  p?: number; // parallelism (default 1)
  dkLen?: number; // output key bytes (default 32)
}

export function derivePassphraseKeyArgon2id(
  passphrase: string | Uint8Array,
  salt: Uint8Array,
  params?: Argon2idParams
): Uint8Array {
  if (salt.byteLength < 8) {
    throw new Error('Argon2id salt must be at least 8 bytes');
  }
  const m = params?.m ?? ARGON2ID_DEFAULT_M_KIB;
  const t = params?.t ?? ARGON2ID_DEFAULT_T;
  const p = params?.p ?? ARGON2ID_DEFAULT_P;
  const dkLen = params?.dkLen ?? 32;
  return argon2id(passphrase, salt, { m, t, p, dkLen });
}

export async function derivePassphraseKeyArgon2idAsync(
  passphrase: string | Uint8Array,
  salt: Uint8Array,
  params?: Argon2idParams
): Promise<Uint8Array> {
  if (salt.byteLength < 8) {
    throw new Error('Argon2id salt must be at least 8 bytes');
  }
  const m = params?.m ?? ARGON2ID_DEFAULT_M_KIB;
  const t = params?.t ?? ARGON2ID_DEFAULT_T;
  const p = params?.p ?? ARGON2ID_DEFAULT_P;
  const dkLen = params?.dkLen ?? 32;
  return argon2idAsync(passphrase, salt, { m, t, p, dkLen });
}

/**
 * X-Wing Hybrid Post-Quantum KEM (ML-KEM-768 + X25519, draft-connolly-cfrg-xwing-kem).
 * Secure as long as EITHER ML-KEM-768 OR X25519 remains unbroken.
 */
export interface XWingKeyPair {
  publicKey: Uint8Array; // 1216 bytes
  secretKey: Uint8Array; // 32-byte seed (or expanded key)
}

export interface XWingEncapsulation {
  cipherText: Uint8Array; // 1120 bytes
  sharedSecret: Uint8Array; // 32 bytes
}

/**
 * Explicit X-Wing SHA3-256 combiner over both shared secrets, ciphertexts, and public keys.
 * Supports both the IETF draft-connolly-cfrg-xwing-kem combiner (when ctMlkem/pkMlkem omitted)
 * and full transcript binding across both KEM components.
 */
export function xwingCombineSecrets(params: {
  ssMlkem: Uint8Array;
  ssX25519: Uint8Array;
  ctX25519: Uint8Array;
  pkX25519: Uint8Array;
  ctMlkem?: Uint8Array;
  pkMlkem?: Uint8Array;
}): Uint8Array {
  if (params.ssMlkem.byteLength !== 32 || params.ssX25519.byteLength !== 32) {
    throw new Error('X-Wing shared secret components must be 32 bytes each');
  }
  if (params.ctX25519.byteLength !== 32 || params.pkX25519.byteLength !== 32) {
    throw new Error('X-Wing X25519 ciphertext and public key must be 32 bytes each');
  }
  if (params.ctMlkem && params.pkMlkem) {
    if (params.ctMlkem.byteLength !== 1088 || params.pkMlkem.byteLength !== 1184) {
      throw new Error('Invalid ML-KEM-768 ciphertext or public key length');
    }
    return sha3_256(
      concatUint8Arrays(
        params.ssMlkem,
        params.ssX25519,
        params.ctMlkem,
        params.ctX25519,
        params.pkMlkem,
        params.pkX25519,
        XWING_LABEL_BYTES
      )
    );
  }
  return sha3_256(
    concatUint8Arrays(
      params.ssMlkem,
      params.ssX25519,
      params.ctX25519,
      params.pkX25519,
      XWING_LABEL_BYTES
    )
  );
}

export function xwingKeygen(seed: Uint8Array = getRandomBytes(32)): XWingKeyPair {
  if (seed.byteLength !== 32) {
    throw new Error('X-Wing keygen seed must be 32 bytes');
  }
  const { publicKey, secretKey } = ml_kem768_x25519.keygen(seed);
  return { publicKey, secretKey };
}

export function xwingEncapsulate(
  recipientPublicKey: Uint8Array,
  randomness?: Uint8Array
): XWingEncapsulation {
  if (recipientPublicKey.byteLength !== XWING_PUBLIC_KEY_BYTES) {
    throw new Error(`Invalid X-Wing public key length: expected ${XWING_PUBLIC_KEY_BYTES}, got ${recipientPublicKey.byteLength}`);
  }
  const { cipherText, sharedSecret } = randomness
    ? ml_kem768_x25519.encapsulate(recipientPublicKey, randomness)
    : ml_kem768_x25519.encapsulate(recipientPublicKey);
  return { cipherText, sharedSecret };
}

export function xwingDecapsulate(
  cipherText: Uint8Array,
  recipientSecretKey: Uint8Array
): Uint8Array {
  if (cipherText.byteLength !== XWING_CIPHERTEXT_BYTES) {
    throw new Error(`Invalid X-Wing ciphertext length: expected ${XWING_CIPHERTEXT_BYTES}, got ${cipherText.byteLength}`);
  }
  return ml_kem768_x25519.decapsulate(cipherText, recipientSecretKey);
}

/**
 * Direct access to ML-KEM-768 and X25519 primitives for KAT verification.
 */
export const primitives = {
  ml_kem768,
  ml_kem768_x25519,
  x25519,
  xchacha20poly1305,
  sha256,
  sha3_256,
  shake256,
  hkdf,
  hmac,
  argon2id,
  argon2idAsync,
};

/**
 * Optional Gzip compression inside plaintext before padding & AEAD encryption.
 */
async function gzipBytes(input: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === 'undefined') {
    return null;
  }
  try {
    const cs = new CompressionStream('gzip');
    const readPromise = new Response(cs.readable).arrayBuffer();
    const writer = cs.writable.getWriter();
    await writer.write(input as unknown as BufferSource);
    await writer.close();
    const buf = await readPromise;
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

async function gunzipBytes(input: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('DecompressionStream (gzip) is not available in this runtime');
  }
  const ds = new DecompressionStream('gzip');
  const readPromise = new Response(ds.readable).arrayBuffer();
  const writer = ds.writable.getWriter();
  await writer.write(input as unknown as BufferSource);
  await writer.close();
  const buf = await readPromise;
  return new Uint8Array(buf);
}

function startsWithMagic(bytes: Uint8Array): boolean {
  if (bytes.byteLength < W8NZ_MAGIC.byteLength + 1) return false;
  for (let i = 0; i < W8NZ_MAGIC.byteLength; i++) {
    if (bytes[i] !== W8NZ_MAGIC[i]) return false;
  }
  return true;
}

export interface PackedEnvelopeResult {
  envelopeBytes: Uint8Array;
  compressed: boolean;
  rawBytes: number;
  payloadBytes: number;
  savedPercent: number;
}

export async function packCompressedEnvelope(
  plainBytes: Uint8Array
): Promise<PackedEnvelopeResult> {
  const rawBytes = plainBytes.byteLength;
  const gz = rawBytes >= 96 ? await gzipBytes(plainBytes) : null;

  if (gz && gz.byteLength + 5 < rawBytes) {
    const out = new Uint8Array(5 + gz.byteLength);
    out.set(W8NZ_MAGIC, 0);
    out[4] = W8NZ_FLAG_GZIP;
    out.set(gz, 5);
    const savedPercent =
      rawBytes > 0
        ? Math.max(0, Math.round(((rawBytes - out.byteLength) / rawBytes) * 100))
        : 0;
    return {
      envelopeBytes: out,
      compressed: true,
      rawBytes,
      payloadBytes: out.byteLength,
      savedPercent,
    };
  }

  if (startsWithMagic(plainBytes)) {
    const out = new Uint8Array(5 + plainBytes.byteLength);
    out.set(W8NZ_MAGIC, 0);
    out[4] = W8NZ_FLAG_RAW;
    out.set(plainBytes, 5);
    return {
      envelopeBytes: out,
      compressed: false,
      rawBytes,
      payloadBytes: out.byteLength,
      savedPercent: 0,
    };
  }

  return {
    envelopeBytes: plainBytes,
    compressed: false,
    rawBytes,
    payloadBytes: plainBytes.byteLength,
    savedPercent: 0,
  };
}

export async function unpackCompressedEnvelope(
  envelopeBytes: Uint8Array
): Promise<Uint8Array> {
  if (!startsWithMagic(envelopeBytes)) {
    return envelopeBytes;
  }
  const flag = envelopeBytes[4];
  const body = envelopeBytes.subarray(5);
  if (flag === W8NZ_FLAG_GZIP) {
    return gunzipBytes(body);
  }
  if (flag === W8NZ_FLAG_RAW) {
    return body;
  }
  return envelopeBytes;
}

/**
 * Version 0x01 Symmetric Envelope (XChaCha20-Poly1305 + HKDF-SHA-256 + Bucketed Padding)
 * Wire layout:
 *   [0]      = 0x01 (W8N_ENVELOPE_VERSION)
 *   [1]      = 0x01 (W8N_MODE_SYMMETRIC)
 *   [2]      = flags (bit 0 = padded, bit 1 = Argon2id passphrase salt header present)
 *   [3..27]  = 24-byte random XChaCha20-Poly1305 nonce (or after 22-byte Argon2id header if flag 0x02)
 *   [27..]   = XChaCha20-Poly1305 ciphertext + 16-byte Poly1305 tag (with header [0..27] bound as AAD)
 */
export function encryptEnvelopeV1Bytes(
  plainBytes: Uint8Array,
  masterKeyBytes: Uint8Array,
  options?: { pad?: boolean; aad?: Uint8Array; domain?: string }
): Uint8Array {
  if (masterKeyBytes.byteLength !== 32) {
    throw new Error('Symmetric master key must be 32 bytes (256 bits)');
  }
  const usePadding = options?.pad ?? true;
  const domain = options?.domain ?? 'w8n/v1/envelope-aead';
  const aeadKey = deriveSubkey(masterKeyBytes, domain);
  const nonce = getRandomBytes(XCHACHA_NONCE_BYTES);
  const flags = usePadding ? W8N_FLAG_PADDED : 0x00;

  const header = new Uint8Array(3 + XCHACHA_NONCE_BYTES);
  header[0] = W8N_ENVELOPE_VERSION;
  header[1] = W8N_MODE_SYMMETRIC;
  header[2] = flags;
  header.set(nonce, 3);

  const aad = options?.aad ? concatUint8Arrays(header, options.aad) : header;
  const bodyToEncrypt = usePadding ? padToBucket(plainBytes) : plainBytes;
  const cipher = xchacha20poly1305(aeadKey, nonce, aad);
  const ciphertext = cipher.encrypt(bodyToEncrypt);
  aeadKey.fill(0);

  return concatUint8Arrays(header, ciphertext);
}

export function decryptEnvelopeV1Bytes(
  envelope: Uint8Array,
  masterKeyBytes: Uint8Array,
  options?: { aad?: Uint8Array; domain?: string }
): Uint8Array {
  if (envelope.byteLength < 3 + XCHACHA_NONCE_BYTES + XCHACHA_TAG_BYTES) {
    throw new Error('Truncated v1 envelope');
  }
  const version = envelope[0];
  if (version !== W8N_ENVELOPE_VERSION) {
    throw new Error(`Unsupported w8n envelope version: 0x${version.toString(16).padStart(2, '0')}`);
  }
  const mode = envelope[1];
  if (mode !== W8N_MODE_SYMMETRIC) {
    throw new Error(`Unexpected envelope mode: expected 0x01, got 0x${mode.toString(16)}`);
  }
  if (masterKeyBytes.byteLength !== 32) {
    throw new Error('Symmetric master key must be 32 bytes (256 bits)');
  }
  const flags = envelope[2];
  if ((flags & ~(W8N_FLAG_PADDED | W8N_FLAG_PASSPHRASE_ARGON2ID)) !== 0) {
    throw new Error('Unsupported envelope flags');
  }
  if ((flags & W8N_FLAG_PASSPHRASE_ARGON2ID) !== 0) {
    throw new Error('Envelope is passphrase-protected; use decryptPassphraseEnvelopeV1Bytes');
  }

  const header = envelope.subarray(0, 3 + XCHACHA_NONCE_BYTES);
  const nonce = envelope.subarray(3, 3 + XCHACHA_NONCE_BYTES);
  const ciphertext = envelope.subarray(3 + XCHACHA_NONCE_BYTES);

  const domain = options?.domain ?? 'w8n/v1/envelope-aead';
  const aeadKey = deriveSubkey(masterKeyBytes, domain);
  const aad = options?.aad ? concatUint8Arrays(header, options.aad) : header;

  let decrypted: Uint8Array;
  try {
    const cipher = xchacha20poly1305(aeadKey, nonce, aad);
    decrypted = cipher.decrypt(ciphertext);
  } finally {
    aeadKey.fill(0);
  }

  if ((flags & W8N_FLAG_PADDED) !== 0) {
    return unpadFromBucket(decrypted);
  }
  return decrypted;
}

/**
 * Version 0x01 Hybrid Post-Quantum X-Wing Sealed Envelope
 * Wire layout:
 *   [0]         = 0x01 (W8N_ENVELOPE_VERSION)
 *   [1]         = 0x02 (W8N_MODE_XWING_SEALED)
 *   [2]         = flags (W8N_FLAG_PADDED)
 *   [3..1123]   = 1120-byte X-Wing ciphertext (ML-KEM-768 ct || X25519 eph pk)
 *   [1123..1147]= 24-byte random XChaCha20-Poly1305 nonce
 *   [1147..]    = XChaCha20-Poly1305 ciphertext + 16-byte Poly1305 tag (header bound as AAD)
 */
export function sealEnvelopeXWingV1(
  plainBytes: Uint8Array,
  recipientPublicKey: Uint8Array,
  options?: { pad?: boolean; aad?: Uint8Array }
): Uint8Array {
  const { cipherText: xwingCt, sharedSecret } = xwingEncapsulate(recipientPublicKey);
  const usePadding = options?.pad ?? true;
  const flags = usePadding ? W8N_FLAG_PADDED : 0x00;
  const nonce = getRandomBytes(XCHACHA_NONCE_BYTES);
  const aeadKey = deriveSubkey(sharedSecret, 'w8n/v1/xwing-seal-aead');
  sharedSecret.fill(0);

  const headerLen = 3 + XWING_CIPHERTEXT_BYTES + XCHACHA_NONCE_BYTES;
  const header = new Uint8Array(headerLen);
  header[0] = W8N_ENVELOPE_VERSION;
  header[1] = W8N_MODE_XWING_SEALED;
  header[2] = flags;
  header.set(xwingCt, 3);
  header.set(nonce, 3 + XWING_CIPHERTEXT_BYTES);

  const aad = options?.aad ? concatUint8Arrays(header, options.aad) : header;
  const body = usePadding ? padToBucket(plainBytes) : plainBytes;
  const cipher = xchacha20poly1305(aeadKey, nonce, aad);
  const encrypted = cipher.encrypt(body);
  aeadKey.fill(0);

  return concatUint8Arrays(header, encrypted);
}

export function openEnvelopeXWingV1(
  envelope: Uint8Array,
  recipientSecretKey: Uint8Array,
  options?: { aad?: Uint8Array }
): Uint8Array {
  const headerLen = 3 + XWING_CIPHERTEXT_BYTES + XCHACHA_NONCE_BYTES;
  if (envelope.byteLength < headerLen + XCHACHA_TAG_BYTES) {
    throw new Error('Truncated v1 X-Wing sealed envelope');
  }
  const version = envelope[0];
  if (version !== W8N_ENVELOPE_VERSION) {
    throw new Error(`Unsupported w8n envelope version: 0x${version.toString(16).padStart(2, '0')}`);
  }
  const mode = envelope[1];
  if (mode !== W8N_MODE_XWING_SEALED) {
    throw new Error(`Unexpected envelope mode for X-Wing open: 0x${mode.toString(16)}`);
  }
  const flags = envelope[2];
  if ((flags & ~W8N_FLAG_PADDED) !== 0) {
    throw new Error('Unsupported X-Wing envelope flags');
  }

  const header = envelope.subarray(0, headerLen);
  const xwingCt = envelope.subarray(3, 3 + XWING_CIPHERTEXT_BYTES);
  const nonce = envelope.subarray(3 + XWING_CIPHERTEXT_BYTES, headerLen);
  const ciphertext = envelope.subarray(headerLen);

  const sharedSecret = xwingDecapsulate(xwingCt, recipientSecretKey);
  const aeadKey = deriveSubkey(sharedSecret, 'w8n/v1/xwing-seal-aead');
  sharedSecret.fill(0);

  const aad = options?.aad ? concatUint8Arrays(header, options.aad) : header;
  let decrypted: Uint8Array;
  try {
    decrypted = xchacha20poly1305(aeadKey, nonce, aad).decrypt(ciphertext);
  } finally {
    aeadKey.fill(0);
  }

  if ((flags & W8N_FLAG_PADDED) !== 0) {
    return unpadFromBucket(decrypted);
  }
  return decrypted;
}

/**
 * Passphrase-protected v1 envelope using Argon2id (64 MiB default) + XChaCha20-Poly1305.
 * Wire layout:
 *   [0]      = 0x01 (W8N_ENVELOPE_VERSION)
 *   [1]      = 0x01 (W8N_MODE_SYMMETRIC)
 *   [2]      = W8N_FLAG_PADDED | W8N_FLAG_PASSPHRASE_ARGON2ID (0x03)
 *   [3..19]  = 16-byte random salt
 *   [19..23] = uint32BE memory cost in KiB (default 65536 = 64 MiB)
 *   [23]     = uint8 iterations t (default 3)
 *   [24]     = uint8 parallelism p (default 1)
 *   [25..49] = 24-byte random nonce
 *   [49..]   = XChaCha20-Poly1305 ciphertext + tag
 */
export async function encryptPassphraseEnvelopeV1Bytes(
  plainBytes: Uint8Array,
  passphrase: string,
  saltContext = '',
  argonParams?: Argon2idParams
): Promise<Uint8Array> {
  const randomSalt = getRandomBytes(16);
  const m = argonParams?.m ?? ARGON2ID_DEFAULT_M_KIB;
  const t = argonParams?.t ?? ARGON2ID_DEFAULT_T;
  const p = argonParams?.p ?? ARGON2ID_DEFAULT_P;

  const contextBytes = new TextEncoder().encode(`w8n/v1/argon2id:${saltContext}`);
  const effectiveSalt = sha256(concatUint8Arrays(randomSalt, contextBytes)).subarray(0, 16);
  const rawKey = await derivePassphraseKeyArgon2idAsync(passphrase, effectiveSalt, {
    m,
    t,
    p,
    dkLen: 32,
  });
  const aeadKey = deriveSubkey(rawKey, 'w8n/v1/passphrase-aead');
  rawKey.fill(0);

  const nonce = getRandomBytes(XCHACHA_NONCE_BYTES);
  const header = new Uint8Array(49);
  header[0] = W8N_ENVELOPE_VERSION;
  header[1] = W8N_MODE_SYMMETRIC;
  header[2] = W8N_FLAG_PADDED | W8N_FLAG_PASSPHRASE_ARGON2ID;
  header.set(randomSalt, 3);
  writeUint32BE(header, 19, m);
  header[23] = t & 0xff;
  header[24] = p & 0xff;
  header.set(nonce, 25);

  const padded = padToBucket(plainBytes);
  const ciphertext = xchacha20poly1305(aeadKey, nonce, header).encrypt(padded);
  aeadKey.fill(0);

  return concatUint8Arrays(header, ciphertext);
}

export async function decryptPassphraseEnvelopeV1Bytes(
  envelope: Uint8Array,
  passphrase: string,
  saltContext = ''
): Promise<Uint8Array> {
  if (envelope.byteLength < 49 + XCHACHA_TAG_BYTES) {
    throw new Error('Truncated v1 passphrase envelope');
  }
  const version = envelope[0];
  if (version !== W8N_ENVELOPE_VERSION) {
    throw new Error(`Unsupported w8n envelope version: 0x${version.toString(16).padStart(2, '0')}`);
  }
  if (envelope[1] !== W8N_MODE_SYMMETRIC) {
    throw new Error('Invalid mode for passphrase envelope');
  }
  const flags = envelope[2];
  if ((flags & W8N_FLAG_PASSPHRASE_ARGON2ID) === 0) {
    throw new Error('Envelope does not carry Argon2id passphrase parameters');
  }

  const randomSalt = envelope.subarray(3, 19);
  const m = readUint32BE(envelope, 19);
  const t = envelope[23];
  const p = envelope[24];
  if (m < 8 || m > 262144 || t < 1 || t > 16 || p < 1 || p > 8) {
    throw new Error('Invalid or unsafe Argon2id parameters in envelope header');
  }

  const nonce = envelope.subarray(25, 49);
  const header = envelope.subarray(0, 49);
  const ciphertext = envelope.subarray(49);

  const contextBytes = new TextEncoder().encode(`w8n/v1/argon2id:${saltContext}`);
  const effectiveSalt = sha256(concatUint8Arrays(randomSalt, contextBytes)).subarray(0, 16);
  const rawKey = await derivePassphraseKeyArgon2idAsync(passphrase, effectiveSalt, {
    m,
    t,
    p,
    dkLen: 32,
  });
  const aeadKey = deriveSubkey(rawKey, 'w8n/v1/passphrase-aead');
  rawKey.fill(0);

  let decrypted: Uint8Array;
  try {
    decrypted = xchacha20poly1305(aeadKey, nonce, header).decrypt(ciphertext);
  } finally {
    aeadKey.fill(0);
  }

  if ((flags & W8N_FLAG_PADDED) !== 0) {
    return unpadFromBucket(decrypted);
  }
  return decrypted;
}

/**
 * Authenticated STREAM chunked encryption (Section 3.3) for Files, Voice Memos, and Screen Clips.
 * - 1 MiB (1,048,576 B) chunks (configurable for unit tests)
 * - Per-chunk 24-byte nonce = 19-byte random stream prefix || 32-bit BE chunk counter || 1-byte last-chunk flag (0x01 on final chunk, 0x00 otherwise)
 * - Encrypts { fileName, mimeType, size, createdAt } inside the metadata header so the server stores only opaque ciphertext.
 * - Any truncation, chunk reordering, missing final chunk, or cross-stream splicing fails Poly1305 authentication.
 */
export interface StreamMetadataHeader {
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: number;
}

export interface StreamDecryptedResult {
  metadata: StreamMetadataHeader;
  data: Uint8Array;
}

function buildStreamNonce(
  prefix19: Uint8Array,
  chunkCounter: number,
  isLastChunk: boolean
): Uint8Array {
  const nonce = new Uint8Array(XCHACHA_NONCE_BYTES);
  nonce.set(prefix19, 0);
  writeUint32BE(nonce, 19, chunkCounter >>> 0);
  nonce[23] = isLastChunk ? 0x01 : 0x00;
  return nonce;
}

function buildStreamChunkAad(
  prefix19: Uint8Array,
  chunkCounter: number,
  isLastChunk: boolean
): Uint8Array {
  const aad = new Uint8Array(2 + 19 + 4 + 1);
  aad[0] = W8N_ENVELOPE_VERSION;
  aad[1] = W8N_MODE_STREAM;
  aad.set(prefix19, 2);
  writeUint32BE(aad, 21, chunkCounter >>> 0);
  aad[25] = isLastChunk ? 0x01 : 0x00;
  return aad;
}

export function encryptStreamV1(
  plainBytes: Uint8Array,
  masterKeyBytes: Uint8Array,
  metadata?: Partial<StreamMetadataHeader>,
  chunkSize = STREAM_CHUNK_SIZE
): Uint8Array {
  if (masterKeyBytes.byteLength !== 32) {
    throw new Error('STREAM master key must be 32 bytes');
  }
  if (!Number.isInteger(chunkSize) || chunkSize < 64) {
    throw new RangeError('Invalid STREAM chunk size');
  }

  const prefix19 = getRandomBytes(STREAM_PREFIX_BYTES);
  const headerKey = deriveSubkey(masterKeyBytes, 'w8n/v1/stream-header', prefix19);
  const chunkKey = deriveSubkey(masterKeyBytes, 'w8n/v1/stream-chunk', prefix19);

  const metaObj: StreamMetadataHeader = {
    fileName: metadata?.fileName || 'encrypted.bin',
    mimeType: metadata?.mimeType || 'application/octet-stream',
    size: plainBytes.byteLength,
    createdAt: roundTimestampToMinute(metadata?.createdAt ?? Date.now()),
  };
  const metaJsonBytes = new TextEncoder().encode(JSON.stringify(metaObj));
  const paddedMeta = padToBucket(metaJsonBytes);

  // Header uses reserved counter 0xFFFFFFFF and flag 0xFF
  const headerNonce = new Uint8Array(24);
  headerNonce.set(prefix19, 0);
  writeUint32BE(headerNonce, 19, 0xffffffff);
  headerNonce[23] = 0xff;

  const fixedPreamble = new Uint8Array(2 + STREAM_PREFIX_BYTES);
  fixedPreamble[0] = W8N_ENVELOPE_VERSION;
  fixedPreamble[1] = W8N_MODE_STREAM;
  fixedPreamble.set(prefix19, 2);

  const encryptedHeader = xchacha20poly1305(headerKey, headerNonce, fixedPreamble).encrypt(
    paddedMeta
  );
  headerKey.fill(0);

  const totalPlain = plainBytes.byteLength;
  const totalChunks = Math.max(1, Math.ceil(totalPlain / chunkSize));
  const encodedChunks: Uint8Array[] = [];

  for (let idx = 0; idx < totalChunks; idx++) {
    const start = idx * chunkSize;
    const end = Math.min(totalPlain, start + chunkSize);
    const slice = plainBytes.subarray(start, end);
    const isLast = idx === totalChunks - 1;

    // Pad final chunk (or single chunk) to bucketed size so exact file size is hidden
    const chunkPayload = isLast ? padToBucket(slice) : slice;
    const nonce = buildStreamNonce(prefix19, idx, isLast);
    const aad = buildStreamChunkAad(prefix19, idx, isLast);
    const cipherChunk = xchacha20poly1305(chunkKey, nonce, aad).encrypt(chunkPayload);

    const frame = new Uint8Array(4 + cipherChunk.byteLength);
    writeUint32BE(frame, 0, cipherChunk.byteLength);
    frame.set(cipherChunk, 4);
    encodedChunks.push(frame);
  }
  chunkKey.fill(0);

  const headerFrame = new Uint8Array(4 + encryptedHeader.byteLength);
  writeUint32BE(headerFrame, 0, encryptedHeader.byteLength);
  headerFrame.set(encryptedHeader, 4);

  return concatUint8Arrays(fixedPreamble, headerFrame, ...encodedChunks);
}

export function decryptStreamV1(
  streamBytes: Uint8Array,
  masterKeyBytes: Uint8Array
): StreamDecryptedResult {
  const minLen = 2 + STREAM_PREFIX_BYTES + 4 + 256 + XCHACHA_TAG_BYTES + 4 + XCHACHA_TAG_BYTES;
  if (streamBytes.byteLength < minLen) {
    throw new Error('Truncated v1 STREAM envelope');
  }
  const version = streamBytes[0];
  if (version !== W8N_ENVELOPE_VERSION) {
    throw new Error(`Unsupported w8n STREAM version: 0x${version.toString(16).padStart(2, '0')}`);
  }
  const mode = streamBytes[1];
  if (mode !== W8N_MODE_STREAM) {
    throw new Error(`Invalid STREAM envelope mode: 0x${mode.toString(16)}`);
  }
  if (masterKeyBytes.byteLength !== 32) {
    throw new Error('STREAM master key must be 32 bytes');
  }

  const fixedPreamble = streamBytes.subarray(0, 2 + STREAM_PREFIX_BYTES);
  const prefix19 = streamBytes.subarray(2, 2 + STREAM_PREFIX_BYTES);

  let offset = 2 + STREAM_PREFIX_BYTES;
  const headerCipherLen = readUint32BE(streamBytes, offset);
  offset += 4;
  if (headerCipherLen < 256 + XCHACHA_TAG_BYTES || offset + headerCipherLen > streamBytes.byteLength) {
    throw new Error('Malformed or truncated STREAM metadata header');
  }
  const encryptedHeader = streamBytes.subarray(offset, offset + headerCipherLen);
  offset += headerCipherLen;

  const headerKey = deriveSubkey(masterKeyBytes, 'w8n/v1/stream-header', prefix19);
  const chunkKey = deriveSubkey(masterKeyBytes, 'w8n/v1/stream-chunk', prefix19);

  const headerNonce = new Uint8Array(24);
  headerNonce.set(prefix19, 0);
  writeUint32BE(headerNonce, 19, 0xffffffff);
  headerNonce[23] = 0xff;

  let metadata: StreamMetadataHeader;
  try {
    const paddedMeta = xchacha20poly1305(headerKey, headerNonce, fixedPreamble).decrypt(
      encryptedHeader
    );
    const metaBytes = unpadFromBucket(paddedMeta);
    const parsed = JSON.parse(new TextDecoder().decode(metaBytes)) as StreamMetadataHeader;
    if (
      typeof parsed.fileName !== 'string' ||
      typeof parsed.mimeType !== 'string' ||
      typeof parsed.size !== 'number' ||
      parsed.size < 0
    ) {
      throw new Error('Invalid STREAM metadata fields');
    }
    metadata = parsed;
  } finally {
    headerKey.fill(0);
  }

  if (offset >= streamBytes.byteLength) {
    chunkKey.fill(0);
    throw new Error('Truncated STREAM: zero data chunks present');
  }

  const plainChunks: Uint8Array[] = [];
  let chunkIndex = 0;
  let sawLastChunk = false;

  try {
    while (offset < streamBytes.byteLength) {
      if (offset + 4 > streamBytes.byteLength) {
        throw new Error('Truncated STREAM chunk length prefix');
      }
      const chunkCipherLen = readUint32BE(streamBytes, offset);
      offset += 4;
      if (chunkCipherLen < XCHACHA_TAG_BYTES || offset + chunkCipherLen > streamBytes.byteLength) {
        throw new Error('Truncated STREAM chunk body');
      }
      const cipherChunk = streamBytes.subarray(offset, offset + chunkCipherLen);
      offset += chunkCipherLen;

      const isFinalFrameInBuffer = offset === streamBytes.byteLength;
      // Only the final frame may authenticate with lastChunkFlag = true
      const nonce = buildStreamNonce(prefix19, chunkIndex, isFinalFrameInBuffer);
      const aad = buildStreamChunkAad(prefix19, chunkIndex, isFinalFrameInBuffer);

      const decryptedChunk = xchacha20poly1305(chunkKey, nonce, aad).decrypt(cipherChunk);
      if (isFinalFrameInBuffer) {
        plainChunks.push(unpadFromBucket(decryptedChunk));
        sawLastChunk = true;
      } else {
        plainChunks.push(decryptedChunk);
      }
      chunkIndex += 1;
    }
  } finally {
    chunkKey.fill(0);
  }

  if (!sawLastChunk) {
    throw new Error('Truncated STREAM: missing final chunk authentication flag');
  }

  const assembled = concatUint8Arrays(...plainChunks);
  if (assembled.byteLength !== metadata.size) {
    throw new Error(
      `STREAM size mismatch: metadata declared ${metadata.size} bytes, got ${assembled.byteLength}`
    );
  }

  return { metadata, data: assembled };
}

/**
 * High-level API for Share, Notes, Voice, Screen, and Link encryption (migrated to v1 XChaCha20-Poly1305 + padding).
 */
export async function generateSymmetricKeyB64Url(): Promise<string> {
  return bytesToBase64Url(getRandomBytes(32));
}

export const generateAesGcmKey = generateSymmetricKeyB64Url;
export const createSecretKeyString = generateSymmetricKeyB64Url;

export interface EncryptedTextPayload {
  ciphertextB64: string;
  ivB64: string;
  compressed: boolean;
  rawBytes: number;
  payloadBytes: number;
  savedPercent: number;
}

export async function encryptTextEnvelopeV1(
  plaintext: string,
  keyB64Url: string
): Promise<EncryptedTextPayload> {
  const keyBytes = base64UrlToBytes(keyB64Url);
  const encoded = new TextEncoder().encode(plaintext);
  const packed = await packCompressedEnvelope(encoded);
  const envelope = encryptEnvelopeV1Bytes(packed.envelopeBytes, keyBytes, { pad: true });
  // Extract 24-byte nonce from header [3..27] for API backward compatibility
  const nonceB64 = bytesToBase64Url(envelope.subarray(3, 27));
  return {
    ciphertextB64: bytesToBase64Url(envelope),
    ivB64: nonceB64,
    compressed: packed.compressed,
    rawBytes: packed.rawBytes,
    payloadBytes: packed.payloadBytes,
    savedPercent: packed.savedPercent,
  };
}

export async function decryptTextEnvelopeV1(
  ciphertextB64: string,
  _ivB64: string | null | undefined,
  keyB64Url: string
): Promise<string> {
  const keyBytes = base64UrlToBytes(keyB64Url);
  const envelope = base64UrlToBytes(ciphertextB64);
  const unpackedInner = decryptEnvelopeV1Bytes(envelope, keyBytes);
  const decompressed = await unpackCompressedEnvelope(unpackedInner);
  return new TextDecoder().decode(decompressed);
}

export const encryptTextAesGcm = encryptTextEnvelopeV1;
export const decryptTextAesGcm = decryptTextEnvelopeV1;

export async function encryptStringWithKey(
  plaintext: string,
  keyB64Url: string
): Promise<{
  ciphertext: string;
  iv: string;
  compressed: boolean;
  savedPercent: number;
}> {
  const res = await encryptTextEnvelopeV1(plaintext, keyB64Url);
  return {
    ciphertext: res.ciphertextB64,
    iv: res.ivB64,
    compressed: res.compressed,
    savedPercent: res.savedPercent,
  };
}

export const decryptStringWithKey = decryptTextEnvelopeV1;

export async function encryptBytesStreamV1(
  plainBytes: Uint8Array,
  keyB64Url: string,
  metadata?: Partial<StreamMetadataHeader>
): Promise<{
  ciphertextBytes: Uint8Array;
  ivB64: string;
  compressed: boolean;
  rawBytes: number;
  payloadBytes: number;
  savedPercent: number;
}> {
  const keyBytes = base64UrlToBytes(keyB64Url);
  const packed = await packCompressedEnvelope(plainBytes);
  const streamEnvelope = encryptStreamV1(packed.envelopeBytes, keyBytes, {
    fileName: metadata?.fileName || 'encrypted.bin',
    mimeType: metadata?.mimeType || 'application/octet-stream',
    size: packed.envelopeBytes.byteLength,
    createdAt: metadata?.createdAt,
  });
  const streamPrefixB64 = bytesToBase64Url(streamEnvelope.subarray(2, 2 + STREAM_PREFIX_BYTES));
  return {
    ciphertextBytes: streamEnvelope,
    ivB64: streamPrefixB64,
    compressed: packed.compressed,
    rawBytes: packed.rawBytes,
    payloadBytes: packed.payloadBytes,
    savedPercent: packed.savedPercent,
  };
}

export async function decryptBytesStreamV1WithMeta(
  ciphertextBytes: Uint8Array,
  keyB64Url: string
): Promise<{
  bytes: Uint8Array;
  metadata: StreamMetadataHeader;
}> {
  const keyBytes = base64UrlToBytes(keyB64Url);
  if (ciphertextBytes.byteLength >= 2 && ciphertextBytes[0] === W8N_ENVELOPE_VERSION) {
    if (ciphertextBytes[1] === W8N_MODE_STREAM) {
      const { metadata, data } = decryptStreamV1(ciphertextBytes, keyBytes);
      const unpacked = await unpackCompressedEnvelope(data);
      return {
        bytes: unpacked,
        metadata: {
          ...metadata,
          size: unpacked.byteLength,
        },
      };
    }
    if (ciphertextBytes[1] === W8N_MODE_SYMMETRIC) {
      const inner = decryptEnvelopeV1Bytes(ciphertextBytes, keyBytes);
      const unpacked = await unpackCompressedEnvelope(inner);
      return {
        bytes: unpacked,
        metadata: {
          fileName: 'encrypted.bin',
          mimeType: 'application/octet-stream',
          size: unpacked.byteLength,
          createdAt: roundTimestampToMinute(),
        },
      };
    }
  }
  throw new Error('Invalid or unsupported v1 encrypted binary stream');
}

export async function decryptBytesStreamV1(
  ciphertextBytes: Uint8Array,
  _ivB64: string | null | undefined,
  keyB64Url: string
): Promise<Uint8Array> {
  const res = await decryptBytesStreamV1WithMeta(ciphertextBytes, keyB64Url);
  return res.bytes;
}

export const encryptBytesAesGcm = encryptBytesStreamV1;
export const decryptBytesAesGcm = decryptBytesStreamV1;

export async function encryptBytesWithKey(
  plainBytes: Uint8Array,
  keyB64Url: string,
  metadata?: Partial<StreamMetadataHeader>
): Promise<{
  ciphertextBytes: Uint8Array;
  iv: string;
  compressed: boolean;
  savedPercent: number;
}> {
  const res = await encryptBytesStreamV1(plainBytes, keyB64Url, metadata);
  return {
    ciphertextBytes: res.ciphertextBytes,
    iv: res.ivB64,
    compressed: res.compressed,
    savedPercent: res.savedPercent,
  };
}

export const decryptBytesWithKey = decryptBytesStreamV1;

export async function encryptWithPassphrase(
  plaintext: string,
  passphrase: string,
  saltContext: string,
  argonParams?: Argon2idParams
): Promise<{ ciphertextB64: string; ivB64: string }> {
  const packed = await packCompressedEnvelope(new TextEncoder().encode(plaintext));
  const envBytes = await encryptPassphraseEnvelopeV1Bytes(
    packed.envelopeBytes,
    passphrase,
    saltContext,
    argonParams
  );
  const nonceB64 = bytesToBase64Url(envBytes.subarray(25, 49));
  return {
    ciphertextB64: bytesToBase64Url(envBytes),
    ivB64: nonceB64,
  };
}

export async function decryptWithPassphrase(
  ciphertextB64: string,
  _ivB64: string,
  passphrase: string,
  saltContext: string
): Promise<string> {
  const envBytes = base64UrlToBytes(ciphertextB64);
  const inner = await decryptPassphraseEnvelopeV1Bytes(envBytes, passphrase, saltContext);
  const unpacked = await unpackCompressedEnvelope(inner);
  return new TextDecoder().decode(unpacked);
}

/**
 * Section 3.4: Group-Key & Post-Quantum Hash Ratchet Module (used by Chat, Board, and Meet).
 * - Each room member generates an ephemeral X-Wing keypair on join (and on re-key).
 * - The room link carries a 256-bit pre-shared room secret in #key (never sent to the server).
 * - Members authenticate their X-Wing public key with an HMAC-SHA256 under that secret so the
 *   server cannot mount a MITM attack on key exchange.
 * - Pairwise X-Wing encapsulation distributes each member's sender chain key.
 * - Every message / stroke / frame advances a symmetric hash ratchet (HKDF-SHA-256) and zeroizes
 *   old chain keys and message keys for forward secrecy, and re-keys on join/leave.
 */
export type RatchetPayloadKind = 'chat' | 'board' | 'meet';

export interface GroupJoinAnnouncement {
  version: 1;
  memberId: string;
  epoch: number;
  xwingPublicKeyB64: string;
  authMacB64: string;
}

export interface GroupSenderKeyWelcome {
  version: 1;
  fromMemberId: string;
  toMemberId: string;
  epoch: number;
  xwingCipherTextB64: string;
  sealedSenderStateB64: string;
  authMacB64: string;
}

export interface GroupRatchetPacket {
  version: 1;
  senderId: string;
  epoch: number;
  step: number;
  kind: RatchetPayloadKind;
  envelopeB64: string;
}

interface PeerSenderChainState {
  epoch: number;
  nextStep: number;
  chainKey: Uint8Array;
  mediaKey: Uint8Array;
  skippedMessageKeys: Map<number, Uint8Array>;
  consumedSteps: Set<number>;
}

const MAX_RATCHET_SKIP = 128;

function computeAnnouncementMac(
  authKey: Uint8Array,
  memberId: string,
  epoch: number,
  xwingPublicKey: Uint8Array
): Uint8Array {
  const prefix = new TextEncoder().encode(`w8n/v1/group-announce:${memberId}:${epoch}:`);
  return hmac(sha256, authKey, concatUint8Arrays(prefix, xwingPublicKey));
}

function computeWelcomeMac(
  authKey: Uint8Array,
  fromMemberId: string,
  toMemberId: string,
  epoch: number,
  xwingCipherText: Uint8Array,
  sealedState: Uint8Array
): Uint8Array {
  const prefix = new TextEncoder().encode(
    `w8n/v1/group-welcome:${fromMemberId}->${toMemberId}:${epoch}:`
  );
  return hmac(sha256, authKey, concatUint8Arrays(prefix, xwingCipherText, sealedState));
}

function buildRatchetPacketAad(
  senderId: string,
  epoch: number,
  step: number,
  kind: RatchetPayloadKind
): Uint8Array {
  return new TextEncoder().encode(`w8n/v1/ratchet-aad:${senderId}:${epoch}:${step}:${kind}`);
}

export class GroupRatchetSession {
  public readonly memberId: string;
  private readonly roomAuthKey: Uint8Array;
  private readonly roomFallbackBootstrapKey: Uint8Array;
  private selfKeyPair: XWingKeyPair;
  private selfChainKey: Uint8Array;
  private selfMediaKey: Uint8Array;
  private selfEpoch: number;
  private selfStep: number;
  private readonly peerPublicKeys = new Map<string, { epoch: number; publicKey: Uint8Array }>();
  private readonly peerChains = new Map<string, PeerSenderChainState>();

  constructor(roomSecretB64Url: string, memberId?: string) {
    const rawSecret = base64UrlToBytes(roomSecretB64Url);
    if (rawSecret.byteLength < 16) {
      throw new Error('Room pre-shared secret must be at least 128 bits (256 bits recommended)');
    }
    this.memberId = memberId || bytesToBase64Url(getRandomBytes(12));
    this.roomAuthKey = deriveSubkey(rawSecret, 'w8n/v1/group-auth');
    this.roomFallbackBootstrapKey = deriveSubkey(rawSecret, 'w8n/v1/group-bootstrap');
    this.selfKeyPair = xwingKeygen();
    this.selfChainKey = getRandomBytes(32);
    this.selfEpoch = 1;
    this.selfStep = 0;
    this.selfMediaKey = deriveSubkey(
      this.selfChainKey,
      `w8n/v1/meet-media:${this.memberId}:${this.selfEpoch}`
    );
  }

  public get epoch(): number {
    return this.selfEpoch;
  }

  public get step(): number {
    return this.selfStep;
  }

  public get publicKeyBytes(): Uint8Array {
    return this.selfKeyPair.publicKey;
  }

  public get peerCount(): number {
    return this.peerPublicKeys.size;
  }

  /**
   * Returns our current 32-byte post-quantum media frame encryption key for outbound WebRTC frames.
   */
  public getSelfMediaKey(): Uint8Array {
    return this.selfMediaKey;
  }

  /**
   * Returns an authenticated peer's 32-byte post-quantum media frame decryption key
   * established via X-Wing sender-key welcome, or null if welcome is not yet installed.
   */
  public getPeerMediaKey(peerMemberId: string): Uint8Array | null {
    const chain = this.peerChains.get(peerMemberId);
    return chain ? chain.mediaKey : null;
  }

  /**
   * Generate an HMAC-authenticated X-Wing public key announcement for room join or re-key.
   */
  public createJoinAnnouncement(): GroupJoinAnnouncement {
    const mac = computeAnnouncementMac(
      this.roomAuthKey,
      this.memberId,
      this.selfEpoch,
      this.selfKeyPair.publicKey
    );
    return {
      version: 1,
      memberId: this.memberId,
      epoch: this.selfEpoch,
      xwingPublicKeyB64: bytesToBase64Url(this.selfKeyPair.publicKey),
      authMacB64: bytesToBase64Url(mac),
    };
  }

  /**
   * Verify a peer's X-Wing public key announcement under the room pre-shared secret.
   * Rejects any server MITM key substitution or malformed public key.
   */
  public verifyAndStorePeerAnnouncement(announcement: GroupJoinAnnouncement): boolean {
    if (
      !announcement ||
      announcement.version !== 1 ||
      typeof announcement.memberId !== 'string' ||
      !announcement.memberId ||
      typeof announcement.epoch !== 'number' ||
      announcement.epoch < 1 ||
      !Number.isInteger(announcement.epoch)
    ) {
      throw new Error('Malformed group join announcement');
    }
    if (announcement.memberId === this.memberId) {
      return false;
    }
    const pubKey = base64UrlToBytes(announcement.xwingPublicKeyB64);
    if (pubKey.byteLength !== XWING_PUBLIC_KEY_BYTES) {
      throw new Error('Invalid X-Wing public key length in announcement');
    }
    const providedMac = base64UrlToBytes(announcement.authMacB64);
    if (providedMac.byteLength !== 32) {
      throw new Error('Invalid HMAC length in announcement');
    }
    const expectedMac = computeAnnouncementMac(
      this.roomAuthKey,
      announcement.memberId,
      announcement.epoch,
      pubKey
    );
    if (!constantTimeEqual(providedMac, expectedMac)) {
      throw new Error('Group join announcement HMAC verification failed (wrong room key or MITM)');
    }
    this.peerPublicKeys.set(announcement.memberId, {
      epoch: announcement.epoch,
      publicKey: pubKey,
    });
    return true;
  }

  /**
   * Encapsulate our current sender chain key to an authenticated peer using X-Wing.
   */
  public createSenderKeyWelcomeForPeer(peerMemberId: string): GroupSenderKeyWelcome {
    const peer = this.peerPublicKeys.get(peerMemberId);
    if (!peer) {
      throw new Error(`Peer "${peerMemberId}" has no verified X-Wing public key`);
    }
    const { cipherText, sharedSecret } = xwingEncapsulate(peer.publicKey);
    const wrapKey = deriveSubkey(sharedSecret, 'w8n/v1/group-sender-wrap');
    sharedSecret.fill(0);

    const statePayload = new Uint8Array(4 + 4 + 32);
    writeUint32BE(statePayload, 0, this.selfEpoch);
    writeUint32BE(statePayload, 4, this.selfStep);
    statePayload.set(this.selfChainKey, 8);

    const sealedState = encryptEnvelopeV1Bytes(statePayload, wrapKey, {
      pad: true,
      domain: 'w8n/v1/group-welcome-aead',
    });
    wrapKey.fill(0);
    statePayload.fill(0);

    const mac = computeWelcomeMac(
      this.roomAuthKey,
      this.memberId,
      peerMemberId,
      this.selfEpoch,
      cipherText,
      sealedState
    );

    return {
      version: 1,
      fromMemberId: this.memberId,
      toMemberId: peerMemberId,
      epoch: this.selfEpoch,
      xwingCipherTextB64: bytesToBase64Url(cipherText),
      sealedSenderStateB64: bytesToBase64Url(sealedState),
      authMacB64: bytesToBase64Url(mac),
    };
  }

  /**
   * Decapsulate and install a peer's sender chain key from an X-Wing welcome packet.
   */
  public acceptSenderKeyWelcome(welcome: GroupSenderKeyWelcome): boolean {
    if (
      !welcome ||
      welcome.version !== 1 ||
      typeof welcome.fromMemberId !== 'string' ||
      welcome.toMemberId !== this.memberId ||
      !Number.isInteger(welcome.epoch) ||
      welcome.epoch < 1
    ) {
      throw new Error('Malformed group sender-key welcome packet');
    }
    const cipherText = base64UrlToBytes(welcome.xwingCipherTextB64);
    if (cipherText.byteLength !== XWING_CIPHERTEXT_BYTES) {
      throw new Error('Invalid X-Wing ciphertext length in welcome packet');
    }
    const sealedState = base64UrlToBytes(welcome.sealedSenderStateB64);
    const providedMac = base64UrlToBytes(welcome.authMacB64);
    if (providedMac.byteLength !== 32) {
      throw new Error('Invalid welcome HMAC length');
    }

    const expectedMac = computeWelcomeMac(
      this.roomAuthKey,
      welcome.fromMemberId,
      welcome.toMemberId,
      welcome.epoch,
      cipherText,
      sealedState
    );
    if (!constantTimeEqual(providedMac, expectedMac)) {
      throw new Error('Group welcome HMAC verification failed');
    }

    const sharedSecret = xwingDecapsulate(cipherText, this.selfKeyPair.secretKey);
    const wrapKey = deriveSubkey(sharedSecret, 'w8n/v1/group-sender-wrap');
    sharedSecret.fill(0);

    let statePayload: Uint8Array;
    try {
      statePayload = decryptEnvelopeV1Bytes(sealedState, wrapKey, {
        domain: 'w8n/v1/group-welcome-aead',
      });
    } finally {
      wrapKey.fill(0);
    }

    if (statePayload.byteLength !== 40) {
      throw new Error('Invalid sender chain state payload length');
    }
    const epoch = readUint32BE(statePayload, 0);
    const step = readUint32BE(statePayload, 4);
    const chainKey = statePayload.slice(8, 40);
    statePayload.fill(0);

    const mediaKey = deriveSubkey(
      chainKey,
      `w8n/v1/meet-media:${welcome.fromMemberId}:${epoch}`
    );

    const existing = this.peerChains.get(welcome.fromMemberId);
    if (existing) {
      existing.chainKey.fill(0);
      existing.mediaKey.fill(0);
      for (const mk of existing.skippedMessageKeys.values()) {
        mk.fill(0);
      }
    }

    this.peerChains.set(welcome.fromMemberId, {
      epoch,
      nextStep: step,
      chainKey,
      mediaKey,
      skippedMessageKeys: new Map(),
      consumedSteps: new Set(),
    });
    return true;
  }

  /**
   * Rotate our ephemeral X-Wing keypair and sender chain key on member join or leave.
   */
  public rotateSelfKeysForMembershipChange(removedMemberId?: string): {
    announcement: GroupJoinAnnouncement;
    welcomes: GroupSenderKeyWelcome[];
  } {
    if (removedMemberId) {
      this.peerPublicKeys.delete(removedMemberId);
      const removedChain = this.peerChains.get(removedMemberId);
      if (removedChain) {
        removedChain.chainKey.fill(0);
        removedChain.mediaKey.fill(0);
        for (const mk of removedChain.skippedMessageKeys.values()) {
          mk.fill(0);
        }
        this.peerChains.delete(removedMemberId);
      }
    }

    this.selfChainKey.fill(0);
    this.selfMediaKey.fill(0);
    this.selfChainKey = getRandomBytes(32);
    this.selfKeyPair = xwingKeygen();
    this.selfEpoch += 1;
    this.selfStep = 0;
    this.selfMediaKey = deriveSubkey(
      this.selfChainKey,
      `w8n/v1/meet-media:${this.memberId}:${this.selfEpoch}`
    );

    const announcement = this.createJoinAnnouncement();
    const welcomes: GroupSenderKeyWelcome[] = [];
    for (const peerId of this.peerPublicKeys.keys()) {
      welcomes.push(this.createSenderKeyWelcomeForPeer(peerId));
    }
    return { announcement, welcomes };
  }

  /**
   * Advance the symmetric hash ratchet by one step, encrypt the bucket-padded payload with
   * XChaCha20-Poly1305, and zeroize the previous chain key and one-time message key.
   */
  public encryptRatchetMessage(
    plainBytes: Uint8Array,
    kind: RatchetPayloadKind = 'chat'
  ): GroupRatchetPacket {
    const step = this.selfStep;
    const stepLabel = `w8n/v1/ratchet-msg:${kind}:${step}`;
    const messageKey = deriveSubkey(this.selfChainKey, stepLabel);
    const nextChainKey = deriveSubkey(this.selfChainKey, 'w8n/v1/ratchet-step');
    this.selfChainKey.fill(0);
    this.selfChainKey = nextChainKey;
    this.selfStep += 1;

    const aad = buildRatchetPacketAad(this.memberId, this.selfEpoch, step, kind);
    const envelope = encryptEnvelopeV1Bytes(plainBytes, messageKey, {
      pad: true,
      aad,
      domain: 'w8n/v1/ratchet-aead',
    });
    messageKey.fill(0);

    return {
      version: 1,
      senderId: this.memberId,
      epoch: this.selfEpoch,
      step,
      kind,
      envelopeB64: bytesToBase64Url(envelope),
    };
  }

  public encryptRatchetText(
    plaintext: string,
    kind: RatchetPayloadKind = 'chat'
  ): GroupRatchetPacket {
    return this.encryptRatchetMessage(new TextEncoder().encode(plaintext), kind);
  }

  /**
   * Decrypt a peer's ratcheted packet, advancing the peer's hash ratchet and rejecting replays.
   */
  public decryptRatchetMessage(packet: GroupRatchetPacket): Uint8Array {
    if (
      !packet ||
      packet.version !== 1 ||
      typeof packet.senderId !== 'string' ||
      !packet.senderId ||
      !Number.isInteger(packet.epoch) ||
      packet.epoch < 1 ||
      !Number.isInteger(packet.step) ||
      packet.step < 0 ||
      !['chat', 'board', 'meet'].includes(packet.kind) ||
      typeof packet.envelopeB64 !== 'string'
    ) {
      throw new Error('Malformed group ratchet packet');
    }

    const peerChain = this.peerChains.get(packet.senderId);
    if (!peerChain) {
      throw new Error(`No established X-Wing sender chain for member "${packet.senderId}"`);
    }
    if (packet.epoch !== peerChain.epoch) {
      throw new Error(
        `Ratchet epoch mismatch for "${packet.senderId}": expected ${peerChain.epoch}, got ${packet.epoch}`
      );
    }
    if (peerChain.consumedSteps.has(packet.step)) {
      throw new Error(`Replay detected: ratchet step ${packet.step} already consumed`);
    }

    let messageKey: Uint8Array | undefined;

    if (peerChain.skippedMessageKeys.has(packet.step)) {
      messageKey = peerChain.skippedMessageKeys.get(packet.step)!;
      peerChain.skippedMessageKeys.delete(packet.step);
    } else {
      if (packet.step < peerChain.nextStep) {
        throw new Error(
          `Expired or replayed ratchet step ${packet.step} (current nextStep=${peerChain.nextStep})`
        );
      }
      if (packet.step - peerChain.nextStep > MAX_RATCHET_SKIP) {
        throw new Error('Ratchet step jump exceeds maximum skip window');
      }

      while (peerChain.nextStep <= packet.step) {
        const curStep = peerChain.nextStep;
        const stepLabel = `w8n/v1/ratchet-msg:${packet.kind}:${curStep}`;
        const derivedMsgKey = deriveSubkey(peerChain.chainKey, stepLabel);
        const nextChain = deriveSubkey(peerChain.chainKey, 'w8n/v1/ratchet-step');
        peerChain.chainKey.fill(0);
        peerChain.chainKey = nextChain;
        peerChain.nextStep += 1;

        if (curStep === packet.step) {
          messageKey = derivedMsgKey;
        } else {
          peerChain.skippedMessageKeys.set(curStep, derivedMsgKey);
        }
      }
    }

    if (!messageKey) {
      throw new Error('Failed to derive ratchet message key');
    }

    const envelope = base64UrlToBytes(packet.envelopeB64);
    const aad = buildRatchetPacketAad(packet.senderId, packet.epoch, packet.step, packet.kind);

    try {
      const plaintext = decryptEnvelopeV1Bytes(envelope, messageKey, {
        aad,
        domain: 'w8n/v1/ratchet-aead',
      });
      peerChain.consumedSteps.add(packet.step);
      return plaintext;
    } finally {
      messageKey.fill(0);
    }
  }

  public decryptRatchetText(packet: GroupRatchetPacket): string {
    return new TextDecoder().decode(this.decryptRatchetMessage(packet));
  }

  /**
   * Expose current chain key copy for forward-secrecy unit test verification only.
   */
  public peekSelfChainKeyForTest(): Uint8Array {
    return this.selfChainKey.slice();
  }
}

/**
 * WebRTC Encoded Transform (Insertable Streams) Post-Quantum Media Frame Encryption (Section 4.5).
 * Encrypts encoded audio/video frames with XChaCha20-Poly1305 under the X-Wing-distributed media key.
 * Wire format:
 *   [unencryptedCodecHeader(0..16B), W8N_ENVELOPE_VERSION (0x01), W8N_MODE_MEET_FRAME (0x05), hdrLen (1B), nonce (24B), ciphertext + Poly1305 tag (16B)]
 * The unencryptedCodecHeader + [0x01, 0x05, hdrLen] is bound as Poly1305 AAD so any header or payload tampering is rejected.
 */
export function encryptMeetFrameV1(
  frameBytes: Uint8Array,
  mediaKey32: Uint8Array,
  unencryptedHeaderBytes = 0
): Uint8Array {
  if (mediaKey32.byteLength !== 32) {
    throw new Error('Meet media key must be 32 bytes');
  }
  const hdrLen = Math.max(
    0,
    Math.min(16, Math.floor(unencryptedHeaderBytes), frameBytes.byteLength)
  );
  const unencryptedHeader = frameBytes.subarray(0, hdrLen);
  const payloadToEncrypt = frameBytes.subarray(hdrLen);
  const nonce = getRandomBytes(XCHACHA_NONCE_BYTES);

  const marker = new Uint8Array([W8N_ENVELOPE_VERSION, W8N_MODE_MEET_FRAME, hdrLen]);
  const aad = concatUint8Arrays(unencryptedHeader, marker);
  const cipherAndTag = xchacha20poly1305(mediaKey32, nonce, aad).encrypt(payloadToEncrypt);

  return concatUint8Arrays(unencryptedHeader, marker, nonce, cipherAndTag);
}

export function decryptMeetFrameV1(
  sealedFrameBytes: Uint8Array,
  mediaKey32: Uint8Array
): Uint8Array {
  if (mediaKey32.byteLength !== 32) {
    throw new Error('Meet media key must be 32 bytes');
  }
  const minOverhead = 3 + XCHACHA_NONCE_BYTES + XCHACHA_TAG_BYTES;
  if (sealedFrameBytes.byteLength < minOverhead) {
    throw new Error('Truncated v1 Meet media frame');
  }

  let matchedHdrLen = -1;
  const maxHdrCandidate = Math.min(16, sealedFrameBytes.byteLength - minOverhead);
  for (let candidate = 0; candidate <= maxHdrCandidate; candidate++) {
    if (
      sealedFrameBytes[candidate] === W8N_ENVELOPE_VERSION &&
      sealedFrameBytes[candidate + 1] === W8N_MODE_MEET_FRAME &&
      sealedFrameBytes[candidate + 2] === candidate
    ) {
      matchedHdrLen = candidate;
      break;
    }
  }

  if (matchedHdrLen < 0) {
    throw new Error('Invalid or unsupported v1 Meet media frame marker');
  }

  const unencryptedHeader = sealedFrameBytes.subarray(0, matchedHdrLen);
  const marker = sealedFrameBytes.subarray(matchedHdrLen, matchedHdrLen + 3);
  const nonceStart = matchedHdrLen + 3;
  const cipherStart = nonceStart + XCHACHA_NONCE_BYTES;
  const nonce = sealedFrameBytes.subarray(nonceStart, cipherStart);
  const cipherAndTag = sealedFrameBytes.subarray(cipherStart);

  const aad = concatUint8Arrays(unencryptedHeader, marker);
  const plainPayload = xchacha20poly1305(mediaKey32, nonce, aad).decrypt(cipherAndTag);

  return concatUint8Arrays(unencryptedHeader, plainPayload);
}

/**
 * Attach an XChaCha20-Poly1305 WebRTC Encoded Transform to an RTCRtpSender or RTCRtpReceiver.
 * Supports both createEncodedStreams() and readable/writable insertable stream APIs.
 */
export function attachMeetEncodedTransform(
  rtpEndpoint: unknown,
  direction: 'encrypt' | 'decrypt',
  getMediaKey: () => Uint8Array | null,
  unencryptedHeaderBytes = 1
): boolean {
  if (!rtpEndpoint || typeof rtpEndpoint !== 'object') return false;
  const ep = rtpEndpoint as {
    createEncodedStreams?: () => {
      readable: ReadableStream<{ data: ArrayBuffer }>;
      writable: WritableStream<{ data: ArrayBuffer }>;
    };
    readable?: ReadableStream<{ data: ArrayBuffer }>;
    writable?: WritableStream<{ data: ArrayBuffer }>;
  };

  let readable: ReadableStream<{ data: ArrayBuffer }> | undefined;
  let writable: WritableStream<{ data: ArrayBuffer }> | undefined;

  try {
    if (typeof ep.createEncodedStreams === 'function') {
      const streams = ep.createEncodedStreams();
      readable = streams.readable;
      writable = streams.writable;
    } else if (ep.readable && ep.writable) {
      readable = ep.readable;
      writable = ep.writable;
    }
  } catch {
    return false;
  }

  if (!readable || !writable || typeof TransformStream === 'undefined') {
    return false;
  }

  const transform = new TransformStream<{ data: ArrayBuffer }, { data: ArrayBuffer }>({
    transform(encodedFrame, controller) {
      const key = getMediaKey();
      if (!key || key.byteLength !== 32) {
        return;
      }
      try {
        const inputBytes = new Uint8Array(encodedFrame.data);
        if (inputBytes.byteLength === 0) return;
        const outputBytes =
          direction === 'encrypt'
            ? encryptMeetFrameV1(inputBytes, key, unencryptedHeaderBytes)
            : decryptMeetFrameV1(inputBytes, key);
        const outBuf = outputBytes.buffer.slice(
          outputBytes.byteOffset,
          outputBytes.byteOffset + outputBytes.byteLength
        ) as ArrayBuffer;
        encodedFrame.data = outBuf;
        controller.enqueue(encodedFrame);
      } catch {
        // Drop unauthenticated or malformed media frame
      }
    },
  });

  readable.pipeThrough(transform).pipeTo(writable).catch(() => {});
  return true;
}

/**
 * In-house SHA-256 Proof-of-Work helpers.
 */
export function countLeadingZeroBits(hashBytes: Uint8Array): number {
  let bits = 0;
  for (let i = 0; i < hashBytes.byteLength; i++) {
    const byte = hashBytes[i];
    if (byte === 0) {
      bits += 8;
    } else {
      bits += Math.clz32(byte) - 24;
      break;
    }
  }
  return bits;
}

export async function verifyProofOfWorkHash(
  token: string,
  solution: string | number,
  difficulty: number
): Promise<boolean> {
  const candidate = new TextEncoder().encode(`${token}:${solution}`);
  const digest = sha256(candidate);
  return countLeadingZeroBits(digest) >= difficulty;
}

export async function solveProofOfWork(
  token: string,
  difficulty: number,
  maxIterations = 2_000_000
): Promise<string> {
  const encoder = new TextEncoder();
  for (let nonce = 0; nonce < maxIterations; nonce++) {
    const solution = nonce.toString(36);
    const digest = sha256(encoder.encode(`${token}:${solution}`));
    if (countLeadingZeroBits(digest) >= difficulty) {
      return solution;
    }
  }
  throw new Error('Proof-of-work solver exceeded iteration budget');
}

/**
 * Dedicated Web Worker Client so all crypto (X-Wing, XChaCha20-Poly1305, STREAM, Argon2id)
 * and Proof-of-Work execute off the main browser UI thread.
 */
let sharedCryptoWorker: Worker | null = null;
let nextWorkerReqId = 1;
const pendingWorkerRequests = new Map<
  number,
  { resolve: (val: any) => void; reject: (err: Error) => void }
>();

function getOrCreateCryptoWorker(): Worker | null {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return null;
  }
  if (sharedCryptoWorker) {
    return sharedCryptoWorker;
  }
  try {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (ev: MessageEvent<{ id: number; ok: boolean; result?: unknown; error?: string }>) => {
      const data = ev.data;
      if (!data || typeof data.id !== 'number') return;
      const pending = pendingWorkerRequests.get(data.id);
      if (!pending) return;
      pendingWorkerRequests.delete(data.id);
      if (data.ok) {
        pending.resolve(data.result);
      } else {
        pending.reject(new Error(data.error || 'Crypto worker failed'));
      }
    };
    worker.onerror = (err) => {
      for (const [, pending] of pendingWorkerRequests) {
        pending.reject(new Error(err.message || 'Crypto worker runtime error'));
      }
      pendingWorkerRequests.clear();
      sharedCryptoWorker = null;
    };
    sharedCryptoWorker = worker;
    return worker;
  } catch {
    return null;
  }
}

export async function dispatchCryptoWorker<T>(
  payload: Record<string, unknown>,
  fallback: () => Promise<T> | T
): Promise<T> {
  const worker = getOrCreateCryptoWorker();
  if (!worker) {
    return await fallback();
  }
  const id = nextWorkerReqId++;
  return new Promise<T>((resolve, reject) => {
    pendingWorkerRequests.set(id, { resolve, reject });
    try {
      worker.postMessage({ ...payload, id });
    } catch {
      pendingWorkerRequests.delete(id);
      Promise.resolve(fallback()).then(resolve, reject);
    }
  });
}

export async function solveProofOfWorkInWorker(
  token: string,
  difficulty: number
): Promise<string> {
  return dispatchCryptoWorker<string>(
    { op: 'pow', token, difficulty },
    () => solveProofOfWork(token, difficulty)
  );
}

export async function encryptStringInWorker(
  plaintext: string,
  keyB64Url: string
): Promise<{
  ciphertext: string;
  iv: string;
  compressed: boolean;
  savedPercent: number;
}> {
  return dispatchCryptoWorker(
    { op: 'encryptText', plaintext, keyB64Url },
    () => encryptStringWithKey(plaintext, keyB64Url)
  );
}

export async function decryptStringInWorker(
  ciphertextB64: string,
  ivB64: string | null | undefined,
  keyB64Url: string
): Promise<string> {
  return dispatchCryptoWorker(
    { op: 'decryptText', ciphertextB64, ivB64, keyB64Url },
    () => decryptStringWithKey(ciphertextB64, ivB64, keyB64Url)
  );
}

export async function encryptStreamInWorker(
  plainBytes: Uint8Array,
  keyB64Url: string,
  metadata?: Partial<StreamMetadataHeader>
): Promise<{
  ciphertextBytes: Uint8Array;
  iv: string;
  compressed: boolean;
  savedPercent: number;
}> {
  return dispatchCryptoWorker(
    { op: 'encryptStream', plainBytes, keyB64Url, metadata },
    () => encryptBytesWithKey(plainBytes, keyB64Url, metadata)
  );
}

export async function decryptStreamInWorker(
  ciphertextBytes: Uint8Array,
  keyB64Url: string
): Promise<{
  bytes: Uint8Array;
  metadata: StreamMetadataHeader;
}> {
  return dispatchCryptoWorker(
    { op: 'decryptStream', ciphertextBytes, keyB64Url },
    () => decryptBytesStreamV1WithMeta(ciphertextBytes, keyB64Url)
  );
}

export * from './converter.js';


