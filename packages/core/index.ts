// SPDX-License-Identifier: MIT
/**
 * @w8n/core — Shared client/server cryptographic, compression, and Proof-of-Work primitives
 * Original MIT-licensed code operated by Phireox Technologies Pvt Ltd.
 * Zero external dependencies; uses standard WebCrypto and CompressionStream APIs.
 */

const W8NZ_MAGIC = new Uint8Array([0x57, 0x38, 0x4e, 0x5a]); // "W8NZ"
const W8NZ_FLAG_GZIP = 0x01;
const W8NZ_FLAG_RAW = 0x00;

function getWebCrypto(): Crypto {
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    return globalThis.crypto;
  }
  throw new Error('WebCrypto API (crypto.subtle) is required');
}

export function getRandomBytes(length: number): Uint8Array {
  const buf = new Uint8Array(length);
  getWebCrypto().getRandomValues(buf);
  return buf;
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
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export async function sha256Bytes(input: Uint8Array): Promise<Uint8Array> {
  const digest = await getWebCrypto().subtle.digest(
    'SHA-256',
    input as unknown as BufferSource
  );
  return new Uint8Array(digest);
}

export async function sha256Hex(input: Uint8Array | string): Promise<string> {
  const data =
    typeof input === 'string' ? new TextEncoder().encode(input) : input;
  const hashArray = Array.from(await sha256Bytes(data));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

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

export async function generateAesGcmKey(): Promise<string> {
  const cryptoApi = getWebCrypto();
  const key = await cryptoApi.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
  const raw = await cryptoApi.subtle.exportKey('raw', key);
  return bytesToBase64Url(new Uint8Array(raw));
}

export const createSecretKeyString = generateAesGcmKey;

async function importAesGcmKey(keyB64Url: string): Promise<CryptoKey> {
  const raw = base64UrlToBytes(keyB64Url);
  return getWebCrypto().subtle.importKey(
    'raw',
    raw as unknown as BufferSource,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
}

export interface EncryptedTextPayload {
  ciphertextB64: string;
  ivB64: string;
  compressed: boolean;
  rawBytes: number;
  payloadBytes: number;
  savedPercent: number;
}

export async function encryptTextAesGcm(
  plaintext: string,
  keyB64Url: string
): Promise<EncryptedTextPayload> {
  const cryptoApi = getWebCrypto();
  const key = await importAesGcmKey(keyB64Url);
  const iv = getRandomBytes(12);
  const encoded = new TextEncoder().encode(plaintext);
  const packed = await packCompressedEnvelope(encoded);
  const cipherBuf = await cryptoApi.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    key,
    packed.envelopeBytes as unknown as BufferSource
  );
  return {
    ciphertextB64: bytesToBase64Url(new Uint8Array(cipherBuf)),
    ivB64: bytesToBase64Url(iv),
    compressed: packed.compressed,
    rawBytes: packed.rawBytes,
    payloadBytes: packed.payloadBytes,
    savedPercent: packed.savedPercent,
  };
}

export async function decryptTextAesGcm(
  ciphertextB64: string,
  ivB64: string,
  keyB64Url: string
): Promise<string> {
  const cryptoApi = getWebCrypto();
  const key = await importAesGcmKey(keyB64Url);
  const iv = base64UrlToBytes(ivB64);
  const cipherBytes = base64UrlToBytes(ciphertextB64);
  const plainBuf = await cryptoApi.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    key,
    cipherBytes as unknown as BufferSource
  );
  const unpacked = await unpackCompressedEnvelope(new Uint8Array(plainBuf));
  return new TextDecoder().decode(unpacked);
}

export async function encryptStringWithKey(
  plaintext: string,
  keyB64Url: string
): Promise<{
  ciphertext: string;
  iv: string;
  compressed: boolean;
  savedPercent: number;
}> {
  const res = await encryptTextAesGcm(plaintext, keyB64Url);
  return {
    ciphertext: res.ciphertextB64,
    iv: res.ivB64,
    compressed: res.compressed,
    savedPercent: res.savedPercent,
  };
}

export const decryptStringWithKey = decryptTextAesGcm;

export async function encryptBytesAesGcm(
  plainBytes: Uint8Array,
  keyB64Url: string
): Promise<{
  ciphertextBytes: Uint8Array;
  ivB64: string;
  compressed: boolean;
  rawBytes: number;
  payloadBytes: number;
  savedPercent: number;
}> {
  const cryptoApi = getWebCrypto();
  const key = await importAesGcmKey(keyB64Url);
  const iv = getRandomBytes(12);
  const packed = await packCompressedEnvelope(plainBytes);
  const cipherBuf = await cryptoApi.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    key,
    packed.envelopeBytes as unknown as BufferSource
  );
  return {
    ciphertextBytes: new Uint8Array(cipherBuf),
    ivB64: bytesToBase64Url(iv),
    compressed: packed.compressed,
    rawBytes: packed.rawBytes,
    payloadBytes: packed.payloadBytes,
    savedPercent: packed.savedPercent,
  };
}

export async function decryptBytesAesGcm(
  ciphertextBytes: Uint8Array,
  ivB64: string,
  keyB64Url: string
): Promise<Uint8Array> {
  const cryptoApi = getWebCrypto();
  const key = await importAesGcmKey(keyB64Url);
  const iv = base64UrlToBytes(ivB64);
  const plainBuf = await cryptoApi.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    key,
    ciphertextBytes as unknown as BufferSource
  );
  return unpackCompressedEnvelope(new Uint8Array(plainBuf));
}

export async function encryptBytesWithKey(
  plainBytes: Uint8Array,
  keyB64Url: string
): Promise<{
  ciphertextBytes: Uint8Array;
  iv: string;
  compressed: boolean;
  savedPercent: number;
}> {
  const res = await encryptBytesAesGcm(plainBytes, keyB64Url);
  return {
    ciphertextBytes: res.ciphertextBytes,
    iv: res.ivB64,
    compressed: res.compressed,
    savedPercent: res.savedPercent,
  };
}

export const decryptBytesWithKey = decryptBytesAesGcm;

async function derivePassphraseKey(
  passphrase: string,
  saltContext: string
): Promise<CryptoKey> {
  const cryptoApi = getWebCrypto();
  const enc = new TextEncoder();
  const baseKey = await cryptoApi.subtle.importKey(
    'raw',
    enc.encode(passphrase) as unknown as BufferSource,
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return cryptoApi.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode(`w8n-pbkdf2:${saltContext}`) as unknown as BufferSource,
      iterations: 120_000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptWithPassphrase(
  plaintext: string,
  passphrase: string,
  saltContext: string
): Promise<{ ciphertextB64: string; ivB64: string }> {
  const cryptoApi = getWebCrypto();
  const key = await derivePassphraseKey(passphrase, saltContext);
  const iv = getRandomBytes(12);
  const packed = await packCompressedEnvelope(
    new TextEncoder().encode(plaintext)
  );
  const cipherBuf = await cryptoApi.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    key,
    packed.envelopeBytes as unknown as BufferSource
  );
  return {
    ciphertextB64: bytesToBase64Url(new Uint8Array(cipherBuf)),
    ivB64: bytesToBase64Url(iv),
  };
}

export async function decryptWithPassphrase(
  ciphertextB64: string,
  ivB64: string,
  passphrase: string,
  saltContext: string
): Promise<string> {
  const cryptoApi = getWebCrypto();
  const key = await derivePassphraseKey(passphrase, saltContext);
  const iv = base64UrlToBytes(ivB64);
  const cipherBytes = base64UrlToBytes(ciphertextB64);
  const plainBuf = await cryptoApi.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    key,
    cipherBytes as unknown as BufferSource
  );
  const unpacked = await unpackCompressedEnvelope(new Uint8Array(plainBuf));
  return new TextDecoder().decode(unpacked);
}

/**
 * In-house SHA-256 Proof-of-Work helpers (replaces third-party Turnstile captcha).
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
  const digest = await sha256Bytes(candidate);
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
    const digest = await sha256Bytes(encoder.encode(`${token}:${solution}`));
    if (countLeadingZeroBits(digest) >= difficulty) {
      return solution;
    }
  }
  throw new Error('Proof-of-work solver exceeded iteration budget');
}
