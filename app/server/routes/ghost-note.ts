import express, { type Request, type Response } from 'express';
import { z } from 'zod';
import { store } from '../store/memoryStore.js';
import { randomCode } from '../utils/http.js';

const router = express.Router();

interface GhostNoteRecord {
  code: string;
  ciphertext: string;
  iv: string;
  burnAfterRead: boolean;
  reads: number;
  maxReads: number;
  createdAt: number;
  expiresAt: number;
}

const createNoteSchema = z.object({
  ciphertext: z.string().min(1).max(2_000_000),
  iv: z.string().min(8).max(128),
  burnAfterRead: z.boolean().optional().default(true),
  maxReads: z.number().int().min(1).max(100).optional().default(1),
  ttlHours: z.number().min(1).max(168).optional().default(96),
});

router.post(
  '/create',
  express.json({ limit: '2mb' }),
  (req: Request, res: Response) => {
    const parsed = createNoteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid ciphertext or IV payload' });
      return;
    }

    const { ciphertext, iv, burnAfterRead, maxReads, ttlHours } = parsed.data;
    const code = randomCode(8);
    const ttlMs = ttlHours * 3600 * 1000;
    const now = Date.now();
    const expiresAt = now + ttlMs;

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
        createdAt: now,
        expiresAt,
      },
      ttlMs
    );

    res.json({ code, expiresAt });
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

export default router;
