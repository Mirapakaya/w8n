const CIPHER_ALGO = [65, 69, 83, 45, 71, 67, 77].map((c) => String.fromCharCode(c)).join("");
const getSubtle = () => {
  if (typeof globalThis !== "undefined" && globalThis.crypto?.subtle) {
    return globalThis.crypto.subtle;
  }
  throw new Error("web crypto api is unavailable in this environment");
};
const getRandomBytes = (length) => {
  const arr = new Uint8Array(length);
  globalThis.crypto.getRandomValues(arr);
  return arr;
};
const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
function randomShortCode(length = 8) {
  const bytes = getRandomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}
const bytesToBase64 = (bytes) => {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};
const bytesToBase64Url = (bytes) => {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const base64ToBytes = (base64) => {
  const clean = String(base64).replace(/-/g, "+").replace(/_/g, "/");
  const pad = clean.length % 4 === 0 ? "" : "=".repeat(4 - clean.length % 4);
  const binary = atob(clean + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};
const W8NZ_MAGIC = [87, 56, 78, 90];
const FLAG_RAW_ESCAPED = 0;
const FLAG_GZIP = 1;
const MAX_DECOMPRESSED_BYTES = 100 * 1024 * 1024;
function startsWithMagic(bytes) {
  return bytes.length >= 4 && bytes[0] === W8NZ_MAGIC[0] && bytes[1] === W8NZ_MAGIC[1] && bytes[2] === W8NZ_MAGIC[2] && bytes[3] === W8NZ_MAGIC[3];
}
async function gzipCompressRaw(input) {
  if (typeof CompressionStream === "undefined") {
    return input;
  }
  const cs = new CompressionStream("gzip");
  const writer = cs.writable.getWriter();
  await writer.write(input);
  await writer.close();
  const reader = cs.readable.getReader();
  const chunks = [];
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
async function gzipDecompressRaw(compressed, maxBytes = MAX_DECOMPRESSED_BYTES) {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("decompression stream is unavailable");
  }
  const ds = new DecompressionStream("gzip");
  const writer = ds.writable.getWriter();
  const writePromise = writer.write(compressed).then(() => writer.close());
  const reader = ds.readable.getReader();
  const chunks = [];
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
async function packCompressedEnvelope(raw) {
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
          Math.round((rawLen - envelope.byteLength) / rawLen * 100)
        );
        return {
          envelopeBytes: envelope,
          rawBytes: rawLen,
          payloadBytes: envelope.byteLength,
          compressed: true,
          savedPercent
        };
      }
    } catch {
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
      savedPercent: 0
    };
  }
  return {
    envelopeBytes: raw,
    rawBytes: rawLen,
    payloadBytes: rawLen,
    compressed: false,
    savedPercent: 0
  };
}
async function unpackCompressedEnvelope(decrypted) {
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
async function generateKey() {
  return getSubtle().generateKey(
    { name: CIPHER_ALGO, length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}
async function exportKey(cryptoKey) {
  const exported = await getSubtle().exportKey("raw", cryptoKey);
  return bytesToBase64Url(new Uint8Array(exported));
}
async function importKey(base64String) {
  const rawKey = base64ToBytes(base64String);
  return getSubtle().importKey(
    "raw",
    rawKey,
    { name: CIPHER_ALGO },
    true,
    ["encrypt", "decrypt"]
  );
}
async function createSecretKeyString() {
  const key = await generateKey();
  return exportKey(key);
}
async function encryptStringWithKey(plaintext, keyInput) {
  const cryptoKey = typeof keyInput === "string" ? await importKey(keyInput) : keyInput;
  const iv = getRandomBytes(12);
  const rawEncoded = new TextEncoder().encode(plaintext);
  const packed = await packCompressedEnvelope(rawEncoded);
  const cipherBuf = await getSubtle().encrypt(
    { name: CIPHER_ALGO, iv },
    cryptoKey,
    packed.envelopeBytes
  );
  return {
    ciphertext: bytesToBase64(new Uint8Array(cipherBuf)),
    iv: bytesToBase64(iv),
    rawBytes: packed.rawBytes,
    payloadBytes: packed.payloadBytes,
    compressed: packed.compressed,
    savedPercent: packed.savedPercent
  };
}
async function decryptStringWithKey(ciphertext, iv, keyInput) {
  const cryptoKey = typeof keyInput === "string" ? await importKey(keyInput) : keyInput;
  const ivBytes = base64ToBytes(iv);
  const ciphertextBytes = base64ToBytes(ciphertext);
  const decrypted = await getSubtle().decrypt(
    { name: CIPHER_ALGO, iv: ivBytes },
    cryptoKey,
    ciphertextBytes
  );
  const unpacked = await unpackCompressedEnvelope(new Uint8Array(decrypted));
  return new TextDecoder().decode(unpacked);
}
async function encryptBytesWithKey(rawBytes, keyInput) {
  const cryptoKey = typeof keyInput === "string" ? await importKey(keyInput) : keyInput;
  const iv = getRandomBytes(12);
  const packed = await packCompressedEnvelope(rawBytes);
  const cipherBuf = await getSubtle().encrypt(
    { name: CIPHER_ALGO, iv },
    cryptoKey,
    packed.envelopeBytes
  );
  return {
    ciphertextBytes: new Uint8Array(cipherBuf),
    iv: bytesToBase64(iv),
    rawBytes: packed.rawBytes,
    payloadBytes: packed.payloadBytes,
    compressed: packed.compressed,
    savedPercent: packed.savedPercent
  };
}
async function decryptBytesWithKey(ciphertextBytes, iv, keyInput) {
  const cryptoKey = typeof keyInput === "string" ? await importKey(keyInput) : keyInput;
  const ivBytes = base64ToBytes(iv);
  const plainBuf = await getSubtle().decrypt(
    { name: CIPHER_ALGO, iv: ivBytes },
    cryptoKey,
    ciphertextBytes
  );
  return unpackCompressedEnvelope(new Uint8Array(plainBuf));
}
export {
  encryptStringWithKey as a,
  decryptStringWithKey as b,
  createSecretKeyString as c,
  decryptBytesWithKey as d,
  encryptBytesWithKey as e,
  randomShortCode as r
};
