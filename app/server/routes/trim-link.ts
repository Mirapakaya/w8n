import express, { type Request, type Response } from 'express';
import {
  W8N_ENVELOPE_VERSION,
  W8N_MODE_SYMMETRIC,
  base64UrlToBytes,
  roundTimestampToMinute,
} from '@w8n/core';
import { store } from '../store/sqliteStore.js';
import { randomCode } from '../utils/http.js';
import { hasZeroKnowledgeViolation } from './ghost-note.js';

const router = express.Router();

export interface EncryptedTrimLinkRecord {
  slug: string;
  ciphertext: string;
  iv: string;
  clicks: number;
  burnAfterRead: boolean;
  createdAt: number;
  expiresAt: number;
}

const FORBIDDEN_PLAINTEXT_URL_KEYS = ['url', 'targetUrl', 'original', 'destination', 'href'];

function hasPlaintextUrlLeak(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null;
  const record = body as Record<string, unknown>;
  for (const key of FORBIDDEN_PLAINTEXT_URL_KEYS) {
    if (key in record && record[key] !== undefined && record[key] !== null) {
      return key;
    }
  }
  return hasZeroKnowledgeViolation(body);
}

function isValidEncryptedUrlEnvelope(ciphertext: unknown, iv: unknown): boolean {
  if (typeof ciphertext !== 'string' || typeof iv !== 'string') return false;
  if (ciphertext.length < 36 || ciphertext.length > 16384) return false;
  if (iv.length < 16 || iv.length > 64) return false;
  try {
    const envBytes = base64UrlToBytes(ciphertext);
    const ivBytes = base64UrlToBytes(iv);
    if (envBytes.byteLength < 2 + 24 + 16) return false;
    if (envBytes[0] !== W8N_ENVELOPE_VERSION) return false;
    if (envBytes[1] !== W8N_MODE_SYMMETRIC) return false;
    if (ivBytes.byteLength !== 24) return false;
    return true;
  } catch {
    return false;
  }
}

const cleanSlugInput = (raw: unknown): string => {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-_]/g, '')
    .slice(0, 32);
};

const handleShorten = (req: Request, res: Response): void => {
  const violation = hasPlaintextUrlLeak(req.body);
  if (violation) {
    res.status(400).json({
      error: `Plaintext URL or secret key field "${violation}" rejected. Encrypt the destination URL in the browser before calling /link/shorten.`,
    });
    return;
  }

  const { ciphertext, iv, customSlug, ttlHours, burnAfterRead } = req.body || {};
  if (!isValidEncryptedUrlEnvelope(ciphertext, iv)) {
    res.status(400).json({
      error:
        'Invalid or missing v1 (0x01) encrypted URL envelope and 24-byte nonce.',
    });
    return;
  }

  const cleanedCustom = customSlug ? cleanSlugInput(customSlug) : '';
  if (cleanedCustom.length >= 2 && store.get<EncryptedTrimLinkRecord>('trim_link', cleanedCustom)) {
    res.status(409).json({
      error: 'Custom short link code is already in use.',
    });
    return;
  }

  const slug = cleanedCustom.length >= 2 ? cleanedCustom : randomCode(6);
  const safeHours = Math.min(168, Math.max(1, Number(ttlHours) || 96));
  const ttlMs = safeHours * 60 * 60 * 1000;
  const now = Date.now();
  const createdAt = roundTimestampToMinute(now);
  const expiresAt = roundTimestampToMinute(now + ttlMs);
  const burn = Boolean(burnAfterRead);

  const record: EncryptedTrimLinkRecord = {
    slug,
    ciphertext: String(ciphertext),
    iv: String(iv),
    clicks: 0,
    burnAfterRead: burn,
    createdAt,
    expiresAt,
  };

  store.put<EncryptedTrimLinkRecord>('trim_link', slug, record, ttlMs);

  const host = req.get('host') || 'localhost:3000';
  const proto = req.protocol || 'http';
  res.setHeader('Cache-Control', 'no-store');
  res.status(201).json({
    shortUrl: `${proto}://${host}/l/${slug}`,
    shortPath: `/l/${slug}`,
    slug,
    clicks: 0,
    burnAfterRead: burn,
    createdAt,
    expiresAt,
  });
};

router.post('/shorten', express.json({ limit: '32kb' }), handleShorten);
router.post('/create', express.json({ limit: '32kb' }), handleShorten);

const handleStats = (req: Request, res: Response): void => {
  const slug = cleanSlugInput(req.params.slug);
  const data = store.get<EncryptedTrimLinkRecord>('trim_link', slug);
  if (!data) {
    res.status(404).json({ error: 'Short link not found or expired' });
    return;
  }

  res.setHeader('Cache-Control', 'no-store');
  res.json({
    slug: data.slug,
    ciphertext: data.ciphertext,
    iv: data.iv,
    clicks: data.clicks,
    burnAfterRead: data.burnAfterRead,
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
  });
};

router.get('/stats/:slug', handleStats);
router.get('/:slug/stats', handleStats);

const handleResolve = (req: Request, res: Response): void => {
  const slug = cleanSlugInput(req.params.slug);
  const data = store.get<EncryptedTrimLinkRecord>('trim_link', slug);
  if (!data) {
    res.status(404).json({ error: 'Short link not found, expired, or already burned' });
    return;
  }

  data.clicks += 1;
  let burned = false;

  if (data.burnAfterRead) {
    store.delete('trim_link', slug);
    burned = true;
  } else {
    const remainingTtl = Math.max(1000, data.expiresAt - Date.now());
    store.put<EncryptedTrimLinkRecord>('trim_link', slug, data, remainingTtl);
  }

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.json({
    slug: data.slug,
    ciphertext: data.ciphertext,
    iv: data.iv,
    clicks: data.clicks,
    burnAfterRead: data.burnAfterRead,
    burned,
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
  });
};

router.post('/resolve/:slug', handleResolve);
router.get('/resolve/:slug', handleResolve);

router.get('/:slug', (req: Request, res: Response) => {
  const slug = cleanSlugInput(req.params.slug);
  if (!slug) {
    res.status(404).send('Link not found');
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.redirect(302, `/tools/links?slug=${encodeURIComponent(slug)}`);
});

export default router;
