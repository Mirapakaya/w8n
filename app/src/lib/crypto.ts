// Genuine WebCrypto AES-256-GCM & PBKDF2-SHA256 E2EE Library for w8n
// Works in both Browser (window.crypto.subtle) and Node.js 20+ (globalThis.crypto.subtle)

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
): Promise<{ ciphertext: string; iv: string }> {
  const iv = getRandomBytes(12);
  const encoded = new TextEncoder().encode(plaintext);
  const ciphertext = await getSubtle().encrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    cryptoKey,
    encoded
  );
  return {
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
    iv: bytesToBase64(iv),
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
  return new TextDecoder().decode(decrypted);
}

export async function encryptTextAesGcm(
  plaintext: string,
  keyBase64: string | CryptoKey
): Promise<{ ciphertextB64: string; ivB64: string }> {
  const cryptoKey =
    typeof keyBase64 === 'string' ? await importKey(keyBase64) : keyBase64;
  const { ciphertext, iv } = await encryptText(cryptoKey, plaintext);
  return { ciphertextB64: ciphertext, ivB64: iv };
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
): Promise<{ ciphertextBytes: Uint8Array; ivB64: string }> {
  const cryptoKey =
    typeof keyBase64 === 'string' ? await importKey(keyBase64) : keyBase64;
  const iv = getRandomBytes(12);
  const cipherBuf = await getSubtle().encrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    cryptoKey,
    rawBytes as unknown as BufferSource
  );
  return {
    ciphertextBytes: new Uint8Array(cipherBuf),
    ivB64: bytesToBase64(iv),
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
  return new Uint8Array(plainBuf);
}

export async function encryptWithPassphrase(
  plaintext: string,
  passphrase: string,
  saltString = 'w8n-room-salt'
): Promise<{ ciphertextB64: string; ivB64: string }> {
  const key = await deriveKeyFromPassphrase(passphrase, saltString);
  const { ciphertext, iv } = await encryptText(key, plaintext);
  return { ciphertextB64: ciphertext, ivB64: iv };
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

export async function sha256Hex(inputBytes: Uint8Array | string): Promise<string> {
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
