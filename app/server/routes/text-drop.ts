import crypto from 'node:crypto';
import express, { type Request, type Response } from 'express';
import { z } from 'zod';
import { roundTimestampToMinute } from '@w8n/core';
import { env } from '../config/env.js';
import { store } from '../store/sqliteStore.js';
import { randomCode, randomId } from '../utils/http.js';
import { hasZeroKnowledgeViolation } from './ghost-note.js';

const router = express.Router();

const ALLOWED_LANGS = new Set([
  'plaintext',
  'text',
  'javascript',
  'typescript',
  'python',
  'json',
  'html',
  'css',
  'bash',
  'sql',
  'rust',
  'go',
  'markdown',
]);

export interface TextDropRecord {
  code: string;
  title: string;
  text: string;
  language: string;
  charCount: number;
  burnAfterRead: boolean;
  isEncrypted: boolean;
  iv: string | null;
  burnTokenHash: string;
  createdAt: number;
  expiresAt: number;
}

const dropSchema = z.object({
  text: z.string().max(500_000).optional(),
  content: z.string().max(500_000).optional(),
  title: z.string().max(120).optional().default(''),
  language: z.string().max(32).optional().default('plaintext'),
  burnAfterRead: z.boolean().optional().default(false),
  encrypted: z.boolean().optional().default(true),
  isEncrypted: z.boolean().optional().default(true),
  iv: z.string().min(8).max(64),
  ttlHours: z.number().min(1).max(96).optional().default(env.DEFAULT_EXPIRY_HOURS),
});

function hashBurnToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

const handleCreateDrop = (req: Request, res: Response): void => {
  const violated = hasZeroKnowledgeViolation(req.body);
  if (violated) {
    res.status(400).json({
      error: `Client-encryption boundary violation: field "${violated}" must never be sent to the server`,
    });
    return;
  }

  if (req.body?.encrypted === false || req.body?.isEncrypted === false) {
    res.status(400).json({
      error: 'Text Drop requires client-encrypted ciphertext and IV',
    });
    return;
  }

  const parsed = dropSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid encrypted snippet payload' });
    return;
  }

  const bodyText = parsed.data.content || parsed.data.text || '';
  if (!bodyText.trim()) {
    res.status(400).json({ error: 'Ciphertext content required (max 500KB)' });
    return;
  }

  const code = randomCode(6);
  const burnToken = randomId(16);
  const burnTokenHash = hashBurnToken(burnToken);
  const safeLang = ALLOWED_LANGS.has(parsed.data.language)
    ? parsed.data.language
    : 'plaintext';
  const ttlMs = Math.min(96, Math.max(1, parsed.data.ttlHours)) * 60 * 60 * 1000;
  const now = Date.now();
  const createdAt = roundTimestampToMinute(now);
  const expiresAt = roundTimestampToMinute(now + ttlMs);

  store.put<TextDropRecord>(
    'text_drop',
    code,
    {
      code,
      title: parsed.data.title,
      text: bodyText,
      language: safeLang,
      charCount: bodyText.length,
      burnAfterRead: parsed.data.burnAfterRead,
      isEncrypted: true,
      iv: parsed.data.iv,
      burnTokenHash,
      createdAt,
      expiresAt,
    },
    ttlMs
  );

  res.status(201).json({
    id: code,
    code,
    burnToken,
    link: `/paste/${code}`,
    shortLink: `/n/${code}`,
    expiresAt,
  });
};

router.post('/', express.json({ limit: '512kb' }), handleCreateDrop);
router.post('/drop', express.json({ limit: '512kb' }), handleCreateDrop);

router.get('/:code', (req: Request, res: Response) => {
  const code = String(req.params.code || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  const data = store.get<TextDropRecord>('text_drop', code);
  if (!data) {
    res
      .status(404)
      .json({ error: 'Snippet not found, expired, or already burned' });
    return;
  }

  if (data.burnAfterRead) {
    store.delete('text_drop', code);
  }

  res.setHeader('Cache-Control', 'no-store');
  res.json({
    id: data.code,
    code: data.code,
    title: data.title,
    content: data.text,
    text: data.text,
    language: data.language,
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
    burnAfterRead: data.burnAfterRead,
    encrypted: data.isEncrypted,
    isEncrypted: data.isEncrypted,
    iv: data.iv,
  });
});

router.delete('/:code', (req: Request, res: Response) => {
  const code = String(req.params.code || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  const data = store.get<TextDropRecord>('text_drop', code);
  if (!data) {
    res.status(404).json({ error: 'Snippet already burned or expired' });
    return;
  }

  const providedToken =
    typeof req.headers['x-burn-token'] === 'string'
      ? req.headers['x-burn-token']
      : typeof req.body?.burnToken === 'string'
        ? req.body.burnToken
        : '';

  if (data.burnTokenHash && providedToken) {
    if (hashBurnToken(providedToken) !== data.burnTokenHash) {
      res.status(403).json({ error: 'Invalid burn token' });
      return;
    }
  }

  store.delete('text_drop', code);
  res.json({ burned: true, code });
});

export default router;
