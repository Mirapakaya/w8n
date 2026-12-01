import express, { type Request, type Response } from 'express';
import multer from 'multer';
import { env } from '../config/env.js';
import { store } from '../store/memoryStore.js';
import { randomCode, buildContentDisposition } from '../utils/http.js';
import { hasZeroKnowledgeViolation } from './ghost-note.js';

export const voiceRouter = express.Router();
export const screenRouter = express.Router();
export const whiteboardRouter = express.Router();
export const secretChatRouter = express.Router();
export const qrRouter = express.Router();

// 5-10% OCI Free-Tier RAM-safe upload caps
const voiceUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB max voice memo
});

const screenUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_BYTES }, // 25 MB max screen clip
});

export interface MediaBlobMeta {
  code: string;
  blobKey: string;
  mime: string;
  filename: string;
  size: number;
  encrypted: boolean;
  iv: string | null;
  createdAt: number;
  expiresAt: number;
}

voiceRouter.post(
  '/upload',
  voiceUpload.single('audioBytes'),
  (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: 'No audio payload received' });
      return;
    }
    const code = randomCode(8);
    const blobKey = `voice_${code}`;
    const filename = `w8n_memo_${code}.webm`;
    const ttlMs = env.DEFAULT_EXPIRY_HOURS * 60 * 60 * 1000;
    const now = Date.now();
    const encrypted =
      req.body?.encrypted === 'true' || req.body?.encrypted === true;
    const iv =
      typeof req.body?.iv === 'string' ? req.body.iv.slice(0, 64) : null;

    // Route binary buffer to FilesystemBlobStore (zero JSON serialization overhead!)
    store.put<Buffer>('voice_memo_blob', blobKey, req.file.buffer, ttlMs);

    store.put<MediaBlobMeta>(
      'voice_memo',
      code,
      {
        code,
        blobKey,
        mime: req.file.mimetype || 'audio/webm',
        filename,
        size: req.file.size,
        encrypted,
        iv,
        createdAt: now,
        expiresAt: now + ttlMs,
      },
      ttlMs
    );

    res.status(201).json({
      success: true,
      code,
      size: req.file.size,
      encrypted,
      url: `/api/v1/voice/play/${code}`,
    });
  }
);

voiceRouter.get('/play/:code', (req: Request, res: Response) => {
  const code = String(req.params.code || '').replace(/[^A-Z0-9_-]/gi, '');
  const meta = store.get<MediaBlobMeta>('voice_memo', code);
  if (!meta) {
    res.status(404).json({ error: 'Memo expired or invalid' });
    return;
  }
  const buf = store.get<Buffer>('voice_memo_blob', meta.blobKey);
  if (!buf) {
    res.status(404).json({ error: 'Memo binary blob expired' });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', meta.mime);
  res.setHeader('Content-Length', String(buf.length));
  res.setHeader(
    'Content-Disposition',
    buildContentDisposition(meta.filename, 'inline')
  );
  res.send(buf);
});

screenRouter.post(
  '/upload',
  screenUpload.single('videoBytes'),
  (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: 'No video payload received' });
      return;
    }
    const code = randomCode(8);
    const blobKey = `screen_${code}`;
    const filename = `w8n_screen_${code}.webm`;
    const ttlMs = env.DEFAULT_EXPIRY_HOURS * 60 * 60 * 1000;
    const now = Date.now();
    const encrypted =
      req.body?.encrypted === 'true' || req.body?.encrypted === true;
    const iv =
      typeof req.body?.iv === 'string' ? req.body.iv.slice(0, 64) : null;

    // Route binary buffer to FilesystemBlobStore (zero JSON serialization overhead!)
    store.put<Buffer>('screen_rec_blob', blobKey, req.file.buffer, ttlMs);

    store.put<MediaBlobMeta>(
      'screen_rec',
      code,
      {
        code,
        blobKey,
        mime: req.file.mimetype || 'video/webm',
        filename,
        size: req.file.size,
        encrypted,
        iv,
        createdAt: now,
        expiresAt: now + ttlMs,
      },
      ttlMs
    );

    res.status(201).json({
      success: true,
      code,
      size: req.file.size,
      encrypted,
      url: `/api/v1/screen/watch/${code}`,
    });
  }
);

screenRouter.get('/watch/:code', (req: Request, res: Response) => {
  const code = String(req.params.code || '').replace(/[^A-Z0-9_-]/gi, '');
  const meta = store.get<MediaBlobMeta>('screen_rec', code);
  if (!meta) {
    res.status(404).json({ error: 'Recording expired or invalid' });
    return;
  }
  const buf = store.get<Buffer>('screen_rec_blob', meta.blobKey);
  if (!buf) {
    res.status(404).json({ error: 'Recording binary blob expired' });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', meta.mime);
  res.setHeader('Content-Length', String(buf.length));
  res.setHeader(
    'Content-Disposition',
    buildContentDisposition(meta.filename, 'inline')
  );
  res.send(buf);
});

whiteboardRouter.post(
  '/snapshot',
  express.json({ limit: '512kb' }),
  (req: Request, res: Response) => {
    const { roomId, state } = req.body || {};
    if (!roomId || !state) {
      res.status(400).json({ error: 'Missing roomId or canvas state' });
      return;
    }
    const cleanRoom = String(roomId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    store.put(
      'whiteboard',
      cleanRoom,
      { roomId: cleanRoom, state, updatedAt: Date.now() },
      env.DEFAULT_EXPIRY_HOURS * 60 * 60 * 1000
    );
    res.json({ success: true, roomId: cleanRoom });
  }
);

whiteboardRouter.get('/snapshot/:roomId', (req: Request, res: Response) => {
  const cleanRoom = String(req.params.roomId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64);
  const data = store.get<{ state: unknown }>('whiteboard', cleanRoom);
  if (!data) {
    res.status(404).json({ error: 'No snapshot found' });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json({ success: true, state: data.state });
});

secretChatRouter.post(
  '/archive',
  express.json({ limit: '512kb' }),
  (req: Request, res: Response) => {
    const violated = hasZeroKnowledgeViolation(req.body);
    if (violated) {
      res.status(400).json({
        error: `Client-encryption boundary violation: "${violated}" must never be sent to the server`,
      });
      return;
    }
    const { roomId, encryptedTranscript, iv } = req.body || {};
    if (!roomId || !encryptedTranscript) {
      res
        .status(400)
        .json({ error: 'Missing roomId or encryptedTranscript' });
      return;
    }
    const id = randomCode(8);
    store.put(
      'chat_archive',
      id,
      {
        id,
        roomId: String(roomId).slice(0, 64),
        encryptedTranscript: String(encryptedTranscript),
        iv: iv ? String(iv).slice(0, 64) : null,
      },
      24 * 60 * 60 * 1000
    );
    res.status(201).json({ success: true, archiveId: id });
  }
);
