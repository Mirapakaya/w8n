// Genuine WebCrypto AES-256-GCM, PBKDF2-SHA256 & Pre-Encryption Gzip E2EE Engine for w8n
// Works identically in Browser (window.crypto.subtle + CompressionStream) and Node.js 20+
// Offloads 100% of compression & encryption CPU from the OCI Always Free VM to the client.

const getSubtle = (): SubtleCrypto => {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    return globalThis.crypto.subtle;
  }
  throw new Error('WebCrypto subtle API is unavailable in this environment');
};

const getRandomBytes = (length: number): Uint8Array => {
  const arr = new Uint8Array(length);
  globalThis.crypto.getRandomValues(arr);
  return arr;
};

const CSPRNG_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function csprngCode(length = 8): string {
  const bytes = getRandomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += CSPRNG_ALPHABET[bytes[i] % CSPRNG_ALPHABET.length];
  }
  return out;
}

export const bytesToBase64 = (bytes: Uint8Array): string => {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export const bytesToBase64Url = (bytes: Uint8Array): string => {
  return bytesToBase64(bytes)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
};

export const base64ToBytes = (base64: string): Uint8Array => {
  const clean = String(base64).replace(/-/g, '+').replace(/_/g, '/');
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(clean, 'base64'));
  }
  const pad = clean.length % 4 === 0 ? '' : '='.repeat(4 - (clean.length % 4));
  const binary = atob(clean + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

// Pre-Encryption Compression Envelope ("W8NZ" + 1-byte flag)
// Compressing BEFORE AES-256-GCM is mandatory because encrypted ciphertext is high-entropy
// and incompressible by HTTP/Caddy gzip.
const W8NZ_MAGIC = [0x57, 0x38, 0x4e, 0x5a] as const; // "W8NZ"
const FLAG_RAW_ESCAPED = 0x00;
const FLAG_GZIP = 0x01;
const MAX_DECOMPRESSED_BYTES = 100 * 1024 * 1024; // 100 MB decompression bomb guard

function startsWithMagic(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 4 &&
    bytes[0] === W8NZ_MAGIC[0] &&
    bytes[1] === W8NZ_MAGIC[1] &&
    bytes[2] === W8NZ_MAGIC[2] &&
    bytes[3] === W8NZ_MAGIC[3]
  );
}

export async function gzipCompressRaw(input: Uint8Array): Promise<Uint8Array> {
  if (typeof CompressionStream === 'undefined') {
    return input;
  }
  const cs = new CompressionStream('gzip');
  const writer = cs.writable.getWriter();
  await writer.write(input as unknown as BufferSource);
  await writer.close();

  const reader = cs.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      total += value.byteLength;
    }
  }

  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

export async function gzipDecompressRaw(
  compressed: Uint8Array,
  maxBytes: number = MAX_DECOMPRESSED_BYTES
): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('DecompressionStream API is unavailable');
  }
  const ds = new DecompressionStream('gzip');
  const writer = ds.writable.getWriter();
  const writePromise = writer
    .write(compressed as unknown as BufferSource)
    .then(() => writer.close());

  const reader = ds.readable.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel('Decompression quota exceeded');
        throw new Error('Decompressed payload exceeds safety limit');
      }
      chunks.push(value);
    }
  }

  await writePromise;

  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

export interface CompressionEnvelopeResult {
  envelopeBytes: Uint8Array;
  rawBytes: number;
  payloadBytes: number;
  compressed: boolean;
  savedPercent: number;
}

export async function packCompressedEnvelope(
  raw: Uint8Array
): Promise<CompressionEnvelopeResult> {
  const rawLen = raw.byteLength;

  if (rawLen >= 72 && typeof CompressionStream !== 'undefined') {
    try {
      const gz = await gzipCompressRaw(raw);
      if (gz.byteLength + 5 < rawLen) {
        const envelope = new Uint8Array(5 + gz.byteLength);
        envelope.set(W8NZ_MAGIC, 0);
        envelope[4] = FLAG_GZIP;
        envelope.set(gz, 5);
        const savedPercent = Math.max(
          1,
          Math.round(((rawLen - envelope.byteLength) / rawLen) * 100)
        );
        return {
          envelopeBytes: envelope,
          rawBytes: rawLen,
          payloadBytes: envelope.byteLength,
          compressed: true,
          savedPercent,
        };
      }
    } catch {
      // Fallback to raw if stream fails
    }
  }

  if (startsWithMagic(raw)) {
    const escaped = new Uint8Array(5 + rawLen);
    escaped.set(W8NZ_MAGIC, 0);
    escaped[4] = FLAG_RAW_ESCAPED;
    escaped.set(raw, 5);
    return {
      envelopeBytes: escaped,
      rawBytes: rawLen,
      payloadBytes: escaped.byteLength,
      compressed: false,
      savedPercent: 0,
    };
  }

  return {
    envelopeBytes: raw,
    rawBytes: rawLen,
    payloadBytes: rawLen,
    compressed: false,
    savedPercent: 0,
  };
}

export async function unpackCompressedEnvelope(
  decrypted: Uint8Array
): Promise<Uint8Array> {
  if (!startsWithMagic(decrypted) || decrypted.byteLength < 5) {
    return decrypted;
  }
  const flag = decrypted[4];
  const body = decrypted.subarray(5);
  if (flag === FLAG_GZIP) {
    return gzipDecompressRaw(body);
  }
  if (flag === FLAG_RAW_ESCAPED) {
    return body;
  }
  return decrypted;
}

export async function generateKey(): Promise<CryptoKey> {
  return getSubtle().generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
}

export async function exportKey(cryptoKey: CryptoKey): Promise<string> {
  const exported = await getSubtle().exportKey('raw', cryptoKey);
  return bytesToBase64Url(new Uint8Array(exported));
}

export async function importKey(base64String: string): Promise<CryptoKey> {
  const rawKey = base64ToBytes(base64String);
  return getSubtle().importKey(
    'raw',
    rawKey as unknown as BufferSource,
    { name: 'AES-GCM' },
    true,
    ['encrypt', 'decrypt']
  );
}

export async function generateAesGcmKey(): Promise<string> {
  const key = await generateKey();
  return exportKey(key);
}

export async function deriveKeyFromPassphrase(
  passphrase: string,
  saltString = 'w8n-room-salt'
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await getSubtle().importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );
  return getSubtle().deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode(`w8n-e2ee-v2:${saltString}`),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptText(
  cryptoKey: CryptoKey,
  plaintext: string
): Promise<{
  ciphertext: string;
  iv: string;
  rawBytes: number;
  payloadBytes: number;
  compressed: boolean;
  savedPercent: number;
}> {
  const iv = getRandomBytes(12);
  const rawEncoded = new TextEncoder().encode(plaintext);
  const packed = await packCompressedEnvelope(rawEncoded);
  const ciphertext = await getSubtle().encrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    cryptoKey,
    packed.envelopeBytes as unknown as BufferSource
  );
  return {
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
    iv: bytesToBase64(iv),
    rawBytes: packed.rawBytes,
    payloadBytes: packed.payloadBytes,
    compressed: packed.compressed,
    savedPercent: packed.savedPercent,
  };
}

export async function decryptText(
  cryptoKey: CryptoKey,
  ciphertext: string,
  iv: string
): Promise<string> {
  const ivBytes = base64ToBytes(iv);
  const ciphertextBytes = base64ToBytes(ciphertext);
  const decrypted = await getSubtle().decrypt(
    { name: 'AES-GCM', iv: ivBytes as unknown as BufferSource },
    cryptoKey,
    ciphertextBytes as unknown as BufferSource
  );
  const unpacked = await unpackCompressedEnvelope(new Uint8Array(decrypted));
  return new TextDecoder().decode(unpacked);
}

export async function encryptTextAesGcm(
  plaintext: string,
  keyBase64: string | CryptoKey
): Promise<{
  ciphertextB64: string;
  ivB64: string;
  rawBytes: number;
  payloadBytes: number;
  compressed: boolean;
  savedPercent: number;
}> {
  const cryptoKey =
    typeof keyBase64 === 'string' ? await importKey(keyBase64) : keyBase64;
  const res = await encryptText(cryptoKey, plaintext);
  return {
    ciphertextB64: res.ciphertext,
    ivB64: res.iv,
    rawBytes: res.rawBytes,
    payloadBytes: res.payloadBytes,
    compressed: res.compressed,
    savedPercent: res.savedPercent,
  };
}

export async function decryptTextAesGcm(
  ciphertextB64: string,
  ivB64: string,
  keyBase64: string | CryptoKey
): Promise<string> {
  const cryptoKey =
    typeof keyBase64 === 'string' ? await importKey(keyBase64) : keyBase64;
  return decryptText(cryptoKey, ciphertextB64, ivB64);
}

export async function encryptBytesAesGcm(
  rawBytes: Uint8Array,
  keyBase64: string | CryptoKey
): Promise<{
  ciphertextBytes: Uint8Array;
  ivB64: string;
  rawBytes: number;
  payloadBytes: number;
  compressed: boolean;
  savedPercent: number;
}> {
  const cryptoKey =
    typeof keyBase64 === 'string' ? await importKey(keyBase64) : keyBase64;
  const iv = getRandomBytes(12);
  const packed = await packCompressedEnvelope(rawBytes);
  const cipherBuf = await getSubtle().encrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    cryptoKey,
    packed.envelopeBytes as unknown as BufferSource
  );
  return {
    ciphertextBytes: new Uint8Array(cipherBuf),
    ivB64: bytesToBase64(iv),
    rawBytes: packed.rawBytes,
    payloadBytes: packed.payloadBytes,
    compressed: packed.compressed,
    savedPercent: packed.savedPercent,
  };
}

export async function decryptBytesAesGcm(
  ciphertextBytes: Uint8Array,
  ivB64: string,
  keyBase64: string | CryptoKey
): Promise<Uint8Array> {
  const cryptoKey =
    typeof keyBase64 === 'string' ? await importKey(keyBase64) : keyBase64;
  const ivBytes = base64ToBytes(ivB64);
  const plainBuf = await getSubtle().decrypt(
    { name: 'AES-GCM', iv: ivBytes as unknown as BufferSource },
    cryptoKey,
    ciphertextBytes as unknown as BufferSource
  );
  return unpackCompressedEnvelope(new Uint8Array(plainBuf));
}

export async function encryptWithPassphrase(
  plaintext: string,
  passphrase: string,
  saltString = 'w8n-room-salt'
): Promise<{
  ciphertextB64: string;
  ivB64: string;
  compressed: boolean;
  savedPercent: number;
}> {
  const key = await deriveKeyFromPassphrase(passphrase, saltString);
  const res = await encryptText(key, plaintext);
  return {
    ciphertextB64: res.ciphertext,
    ivB64: res.iv,
    compressed: res.compressed,
    savedPercent: res.savedPercent,
  };
}

export async function decryptWithPassphrase(
  ciphertextB64: string,
  ivB64: string,
  passphrase: string,
  saltString = 'w8n-room-salt'
): Promise<string> {
  const key = await deriveKeyFromPassphrase(passphrase, saltString);
  return decryptText(key, ciphertextB64, ivB64);
}

export async function sha256Hex(
  inputBytes: Uint8Array | string
): Promise<string> {
  const bytes =
    inputBytes instanceof Uint8Array
      ? inputBytes
      : new TextEncoder().encode(String(inputBytes));
  const digest = await getSubtle().digest(
    'SHA-256',
    bytes as unknown as BufferSource
  );
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
