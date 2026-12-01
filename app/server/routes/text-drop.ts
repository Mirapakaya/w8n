import express, { type Request, type Response } from 'express';
import { z } from 'zod';
import { store } from '../store/memoryStore.js';
import { randomCode } from '../utils/http.js';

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

interface TextDropRecord {
  code: string;
  title: string;
  text: string;
  language: string;
  charCount: number;
  burnAfterRead: boolean;
  isEncrypted: boolean;
  iv: string | null;
  createdAt: number;
  expiresAt: number;
}

const dropSchema = z.object({
  text: z.string().max(500_000).optional(),
  content: z.string().max(500_000).optional(),
  title: z.string().max(120).optional().default(''),
  language: z.string().max(32).optional().default('plaintext'),
  burnAfterRead: z.boolean().optional().default(false),
  encrypted: z.boolean().optional().default(false),
  isEncrypted: z.boolean().optional().default(false),
  iv: z.string().max(64).nullable().optional(),
});

const handleCreateDrop = (req: Request, res: Response): void => {
  const parsed = dropSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid snippet payload' });
    return;
  }

  const bodyText = parsed.data.content || parsed.data.text || '';
  if (!bodyText.trim()) {
    res.status(400).json({ error: 'Text content required (max 500KB)' });
    return;
  }

  const code = randomCode(6);
  const safeLang = ALLOWED_LANGS.has(parsed.data.language)
    ? parsed.data.language
    : 'plaintext';
  const ttlMs = 96 * 60 * 60 * 1000;
  const now = Date.now();
  const expiresAt = now + ttlMs;
  const encFlag = Boolean(parsed.data.encrypted || parsed.data.isEncrypted);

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
      isEncrypted: encFlag,
      iv: parsed.data.iv || null,
      createdAt: now,
      expiresAt,
    },
    ttlMs
  );

  res.json({
    id: code,
    code,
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

export default router;
