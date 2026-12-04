import crypto from 'node:crypto';
import express, { type Request, type Response } from 'express';
import { z } from 'zod';
import { roundTimestampToMinute } from '@w8n/core';
import { store } from '../store/sqliteStore.js';
import { randomCode, randomId } from '../utils/http.js';

const router = express.Router();

export interface GhostNoteRecord {
  code: string;
  ciphertext: string;
  iv: string;
  burnAfterRead: boolean;
  reads: number;
  maxReads: number;
  burnTokenHash: string;
  createdAt: number;
  expiresAt: number;
}

const FORBIDDEN_ZERO_KNOWLEDGE_KEYS = [
  'key',
  'secret',
  'secretKey',
  'passphrase',
  'password',
  'plaintext',
  'rawText',
] as const;

const createNoteSchema = z.object({
  ciphertext: z.string().min(1).max(2_000_000),
  iv: z.string().min(8).max(128),
  burnAfterRead: z.boolean().optional().default(true),
  maxReads: z.number().int().min(1).max(100).optional().default(1),
  ttlHours: z.number().min(1).max(96).optional().default(96),
});

function hashBurnToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function hasZeroKnowledgeViolation(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null;
  const record = body as Record<string, unknown>;
  for (const forbidden of FORBIDDEN_ZERO_KNOWLEDGE_KEYS) {
    if (
      Object.prototype.hasOwnProperty.call(record, forbidden) &&
      record[forbidden] !== undefined
    ) {
      return forbidden;
    }
  }
  return null;
}

router.post(
  '/create',
  express.json({ limit: '2mb' }),
  (req: Request, res: Response) => {
    const violatedField = hasZeroKnowledgeViolation(req.body);
    if (violatedField) {
      res.status(400).json({
        error: `Client-encryption boundary violation: field "${violatedField}" must never be sent to the server`,
      });
      return;
    }

    const parsed = createNoteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid ciphertext or IV payload' });
      return;
    }

    const { ciphertext, iv, burnAfterRead, maxReads, ttlHours } = parsed.data;
    const code = randomCode(8);
    const burnToken = randomId(16);
    const burnTokenHash = hashBurnToken(burnToken);
    const ttlMs = ttlHours * 3600 * 1000;
    const now = Date.now();
    const createdAt = roundTimestampToMinute(now);
    const expiresAt = roundTimestampToMinute(now + ttlMs);

    store.put<GhostNoteRecord>(
      'ghost_note',
      code,
      {
        code,
        ciphertext,
        iv,
        burnAfterRead,
        reads: 0,
        maxReads,
        burnTokenHash,
        createdAt,
        expiresAt,
      },
      ttlMs
    );

    res.status(201).json({
      code,
      burnToken,
      expiresAt,
    });
  }
);

const handlePeek = (req: Request, res: Response): void => {
  const code = String(req.params.code || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  const data = store.get<GhostNoteRecord>('ghost_note', code);
  if (!data) {
    res.status(404).json({
      exists: false,
      found: false,
      error: 'Note not found, expired, or already burned',
    });
    return;
  }

  const readsLeft = Math.max(0, data.maxReads - data.reads);
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    exists: true,
    found: true,
    burnAfterRead: data.burnAfterRead,
    maxReads: data.maxReads,
    reads: data.reads,
    readsLeft,
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
  });
};

router.get('/peek/:code', handlePeek);
router.get('/:code/meta', handlePeek);

const handleReadAndBurn = (req: Request, res: Response): void => {
  const code = String(req.params.code || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  const data = store.get<GhostNoteRecord>('ghost_note', code);
  if (!data) {
    res
      .status(404)
      .json({ error: 'Note not found, expired, or already burned' });
    return;
  }

  data.reads += 1;
  const readsLeft = Math.max(0, data.maxReads - data.reads);
  const shouldBurn = data.burnAfterRead || data.reads >= data.maxReads;

  if (shouldBurn) {
    store.delete('ghost_note', code);
  } else {
    const remainingTtl = Math.max(1000, data.expiresAt - Date.now());
    store.put<GhostNoteRecord>('ghost_note', code, data, remainingTtl);
  }

  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json({
    ciphertext: data.ciphertext,
    iv: data.iv,
    burnAfterRead: data.burnAfterRead,
    maxReads: data.maxReads,
    reads: data.reads,
    readsLeft,
    burned: shouldBurn,
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
  });
};

router.post('/read/:code', handleReadAndBurn);
router.get('/:code', handleReadAndBurn);

const handleManualBurn = (req: Request, res: Response): void => {
  const code = String(req.params.code || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  const data = store.get<GhostNoteRecord>('ghost_note', code);
  if (!data) {
    res.status(404).json({ error: 'Note already burned or expired' });
    return;
  }

  const providedToken =
    typeof req.headers['x-burn-token'] === 'string'
      ? req.headers['x-burn-token']
      : typeof req.body?.burnToken === 'string'
        ? req.body.burnToken
        : '';

  if (data.burnTokenHash && providedToken) {
    const candidateHash = hashBurnToken(providedToken);
    if (candidateHash !== data.burnTokenHash) {
      res.status(403).json({ error: 'Invalid burn token' });
      return;
    }
  }

  store.delete('ghost_note', code);
  res.json({ burned: true, code });
};

router.post('/burn/:code', handleManualBurn);
router.delete('/:code', handleManualBurn);

export default router;
