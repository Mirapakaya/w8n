import {
  generateAesGcmKey,
  encryptTextAesGcm,
  decryptTextAesGcm,
} from '../lib/crypto.js';

export interface GhostNoteCreateOptions {
  maxReads?: number;
  ttlMs?: number;
}

export interface GhostNoteCreated {
  code: string;
  burnToken?: string;
  expiresAt: number;
  shareUrl: string;
  rawBytes: number;
  payloadBytes: number;
  compressed: boolean;
  savedPercent: number;
}

export interface GhostNotePeekResult {
  exists: boolean;
  found?: boolean;
  readsLeft?: number;
  maxReads?: number;
  expiresAt?: number;
}

export interface GhostNoteReadResult {
  plaintext: string;
  burned: boolean;
  readsLeft: number;
}

export const createGhostNote = async (
  content: string,
  options: GhostNoteCreateOptions = { maxReads: 1, ttlMs: 24 * 60 * 60 * 1000 }
): Promise<GhostNoteCreated> => {
  const maxReads = options.maxReads || 1;
  const ttlHours = options.ttlMs
    ? Math.max(1, Math.min(96, Math.round(options.ttlMs / (60 * 60 * 1000))))
    : 24;

  const fullKeyBase64 = await generateAesGcmKey();
  const enc = await encryptTextAesGcm(content, fullKeyBase64);

  const res = await fetch('/api/v1/ghost/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ciphertext: enc.ciphertextB64,
      iv: enc.ivB64,
      burnAfterRead: maxReads === 1,
      maxReads,
      ttlHours,
    }),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Failed to store encrypted note');
  }

  const { code, burnToken, expiresAt } = (await res.json()) as {
    code: string;
    burnToken?: string;
    expiresAt: number;
  };
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return {
    code,
    burnToken,
    expiresAt,
    shareUrl: `${origin}/g/${code}#${fullKeyBase64}`,
    rawBytes: enc.rawBytes,
    payloadBytes: enc.payloadBytes,
    compressed: enc.compressed,
    savedPercent: enc.savedPercent,
  };
};

export const peekGhostNote = async (
  code: string
): Promise<GhostNotePeekResult> => {
  const res = await fetch(`/api/v1/ghost/peek/${encodeURIComponent(code)}`);
  if (!res.ok) {
    return { exists: false };
  }
  return (await res.json()) as GhostNotePeekResult;
};

export const readGhostNote = async (
  code: string,
  fragmentKey: string
): Promise<GhostNoteReadResult> => {
  const res = await fetch(`/api/v1/ghost/read/${encodeURIComponent(code)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = (await res.json()) as {
    ciphertext?: string;
    iv?: string;
    burned?: boolean;
    readsLeft?: number;
    error?: string;
  };
  if (!res.ok || !data.ciphertext || !data.iv) {
    throw new Error(data.error || 'Note has expired or already been burned');
  }
  const plaintext = await decryptTextAesGcm(
    data.ciphertext,
    data.iv,
    fragmentKey
  );
  return {
    plaintext,
    burned: Boolean(data.burned),
    readsLeft: data.readsLeft ?? 0,
  };
};
