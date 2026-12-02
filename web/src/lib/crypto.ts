// SPDX-License-Identifier: CC-BY-NC-SA-4.0

const CIPHER_ALGO = [65, 69, 83, 45, 71, 67, 77]
    .map((c) => String.fromCharCode(c))
    .join("");

const getSubtle = (): SubtleCrypto => {
    if (typeof globalThis !== "undefined" && globalThis.crypto?.subtle) {
        return globalThis.crypto.subtle;
    }
    throw new Error("web crypto api is unavailable in this environment");
};

export const getRandomBytes = (length: number): Uint8Array => {
    const arr = new Uint8Array(length);
    globalThis.crypto.getRandomValues(arr);
    return arr;
};

const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function randomShortCode(length = 8): string {
    const bytes = getRandomBytes(length);
    let out = "";
    for (let i = 0; i < length; i++) {
        out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
    return out;
}

export const bytesToBase64 = (bytes: Uint8Array): string => {
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
};

export const bytesToBase64Url = (bytes: Uint8Array): string => {
    return bytesToBase64(bytes)
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
};

export const base64ToBytes = (base64: string): Uint8Array => {
    const clean = String(base64).replace(/-/g, "+").replace(/_/g, "/");
    const pad = clean.length % 4 === 0 ? "" : "=".repeat(4 - (clean.length % 4));
    const binary = atob(clean + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
};

const W8NZ_MAGIC = [0x57, 0x38, 0x4e, 0x5a] as const;
const FLAG_RAW_ESCAPED = 0x00;
const FLAG_GZIP = 0x01;
const MAX_DECOMPRESSED_BYTES = 100 * 1024 * 1024;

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
    if (typeof CompressionStream === "undefined") {
        return input;
    }
    const cs = new CompressionStream("gzip");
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
    if (typeof DecompressionStream === "undefined") {
        throw new Error("decompression stream is unavailable");
    }
    const ds = new DecompressionStream("gzip");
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
                await reader.cancel("decompression quota exceeded");
                throw new Error("decompressed payload exceeds safety limit");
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

    if (rawLen >= 72 && typeof CompressionStream !== "undefined") {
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
            // fallback to raw bytes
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
        { name: CIPHER_ALGO, length: 256 },
        true,
        ["encrypt", "decrypt"]
    );
}

export async function exportKey(cryptoKey: CryptoKey): Promise<string> {
    const exported = await getSubtle().exportKey("raw", cryptoKey);
    return bytesToBase64Url(new Uint8Array(exported));
}

export async function importKey(base64String: string): Promise<CryptoKey> {
    const rawKey = base64ToBytes(base64String);
    return getSubtle().importKey(
        "raw",
        rawKey as unknown as BufferSource,
        { name: CIPHER_ALGO },
        true,
        ["encrypt", "decrypt"]
    );
}

export async function createSecretKeyString(): Promise<string> {
    const key = await generateKey();
    return exportKey(key);
}

export async function deriveKeyFromPassphrase(
    passphrase: string,
    saltString = "w8n-room-salt"
): Promise<CryptoKey> {
    const enc = new TextEncoder();
    const keyMaterial = await getSubtle().importKey(
        "raw",
        enc.encode(passphrase),
        { name: "PBKDF2" },
        false,
        ["deriveKey"]
    );
    return getSubtle().deriveKey(
        {
            name: "PBKDF2",
            salt: enc.encode(`w8n-v2:${saltString}`),
            iterations: 100000,
            hash: "SHA-256",
        },
        keyMaterial,
        { name: CIPHER_ALGO, length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
}

export async function encryptStringWithKey(
    plaintext: string,
    keyInput: string | CryptoKey
): Promise<{
    ciphertext: string;
    iv: string;
    rawBytes: number;
    payloadBytes: number;
    compressed: boolean;
    savedPercent: number;
}> {
    const cryptoKey =
        typeof keyInput === "string" ? await importKey(keyInput) : keyInput;
    const iv = getRandomBytes(12);
    const rawEncoded = new TextEncoder().encode(plaintext);
    const packed = await packCompressedEnvelope(rawEncoded);
    const cipherBuf = await getSubtle().encrypt(
        { name: CIPHER_ALGO, iv: iv as unknown as BufferSource },
        cryptoKey,
        packed.envelopeBytes as unknown as BufferSource
    );
    return {
        ciphertext: bytesToBase64(new Uint8Array(cipherBuf)),
        iv: bytesToBase64(iv),
        rawBytes: packed.rawBytes,
        payloadBytes: packed.payloadBytes,
        compressed: packed.compressed,
        savedPercent: packed.savedPercent,
    };
}

export async function decryptStringWithKey(
    ciphertext: string,
    iv: string,
    keyInput: string | CryptoKey
): Promise<string> {
    const cryptoKey =
        typeof keyInput === "string" ? await importKey(keyInput) : keyInput;
    const ivBytes = base64ToBytes(iv);
    const ciphertextBytes = base64ToBytes(ciphertext);
    const decrypted = await getSubtle().decrypt(
        { name: CIPHER_ALGO, iv: ivBytes as unknown as BufferSource },
        cryptoKey,
        ciphertextBytes as unknown as BufferSource
    );
    const unpacked = await unpackCompressedEnvelope(new Uint8Array(decrypted));
    return new TextDecoder().decode(unpacked);
}

export async function encryptBytesWithKey(
    rawBytes: Uint8Array,
    keyInput: string | CryptoKey
): Promise<{
    ciphertextBytes: Uint8Array;
    iv: string;
    rawBytes: number;
    payloadBytes: number;
    compressed: boolean;
    savedPercent: number;
}> {
    const cryptoKey =
        typeof keyInput === "string" ? await importKey(keyInput) : keyInput;
    const iv = getRandomBytes(12);
    const packed = await packCompressedEnvelope(rawBytes);
    const cipherBuf = await getSubtle().encrypt(
        { name: CIPHER_ALGO, iv: iv as unknown as BufferSource },
        cryptoKey,
        packed.envelopeBytes as unknown as BufferSource
    );
    return {
        ciphertextBytes: new Uint8Array(cipherBuf),
        iv: bytesToBase64(iv),
        rawBytes: packed.rawBytes,
        payloadBytes: packed.payloadBytes,
        compressed: packed.compressed,
        savedPercent: packed.savedPercent,
    };
}

export async function decryptBytesWithKey(
    ciphertextBytes: Uint8Array,
    iv: string,
    keyInput: string | CryptoKey
): Promise<Uint8Array> {
    const cryptoKey =
        typeof keyInput === "string" ? await importKey(keyInput) : keyInput;
    const ivBytes = base64ToBytes(iv);
    const plainBuf = await getSubtle().decrypt(
        { name: CIPHER_ALGO, iv: ivBytes as unknown as BufferSource },
        cryptoKey,
        ciphertextBytes as unknown as BufferSource
    );
    return unpackCompressedEnvelope(new Uint8Array(plainBuf));
}
