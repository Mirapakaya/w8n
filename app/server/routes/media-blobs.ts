import express, { type Request, type Response } from 'express';
import {
  W8N_ENVELOPE_VERSION,
  W8N_MODE_SYMMETRIC,
  base64UrlToBytes,
  roundTimestampToMinute,
} from '@w8n/core';
import { env } from '../config/env.js';
import { store } from '../store/sqliteStore.js';
import { randomCode, buildContentDisposition } from '../utils/http.js';
import { hasZeroKnowledgeViolation } from './ghost-note.js';

export const voiceRouter = express.Router();
export const screenRouter = express.Router();
export const whiteboardRouter = express.Router();
export const secretChatRouter = express.Router();
export const qrRouter = express.Router();

const MAX_MEDIA_CHUNK_BYTES = 8 * 1024 * 1024; // 8 MB per binary request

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

export interface EncryptedBoardSnapshotRecord {
  roomId: string;
  ciphertext: string;
  iv: string;
  updatedAt: number;
}

function isValidSymmetricEnvelopeB64(ciphertext: unknown, iv: unknown): boolean {
  if (typeof ciphertext !== 'string' || typeof iv !== 'string') return false;
  if (ciphertext.length < 36 || iv.length < 16 || iv.length > 64) return false;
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

voiceRouter.post(
  '/upload',
  express.raw({
    type: ['application/octet-stream', 'audio/*', '*/*'],
    limit: MAX_MEDIA_CHUNK_BYTES,
  }),
  (req: Request, res: Response) => {
    const bodyBuf = Buffer.isBuffer(req.body) ? req.body : null;
    if (!bodyBuf || bodyBuf.byteLength === 0) {
      res.status(400).json({ error: 'No audio payload received' });
      return;
    }

    const encrypted = req.headers['x-w8n-encrypted'] === 'true';
    const iv =
      typeof req.headers['x-w8n-iv'] === 'string'
        ? req.headers['x-w8n-iv'].slice(0, 64)
        : null;
    if (!encrypted || !iv) {
      res.status(400).json({
        error: 'Voice memo upload requires client-encrypted ciphertext and IV',
      });
      return;
    }

    const code = randomCode(8);
    const blobKey = `voice_${code}`;
    const filename = `w8n_memo_${code}.bin`;
    const ttlMs = env.DEFAULT_EXPIRY_HOURS * 60 * 60 * 1000;
    const now = Date.now();

    store.put<Buffer>('voice_memo_blob', blobKey, bodyBuf, ttlMs);

    store.put<MediaBlobMeta>(
      'voice_memo',
      code,
      {
        code,
        blobKey,
        mime: 'application/octet-stream',
        filename,
        size: bodyBuf.byteLength,
        encrypted: true,
        iv,
        createdAt: roundTimestampToMinute(now),
        expiresAt: roundTimestampToMinute(now + ttlMs),
      },
      ttlMs
    );

    res.status(201).json({
      success: true,
      code,
      size: bodyBuf.byteLength,
      encrypted: true,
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
  express.raw({
    type: ['application/octet-stream', 'video/*', '*/*'],
    limit: MAX_MEDIA_CHUNK_BYTES,
  }),
  (req: Request, res: Response) => {
    const bodyBuf = Buffer.isBuffer(req.body) ? req.body : null;
    if (!bodyBuf || bodyBuf.byteLength === 0) {
      res.status(400).json({ error: 'No video payload received' });
      return;
    }

    const encrypted = req.headers['x-w8n-encrypted'] === 'true';
    const iv =
      typeof req.headers['x-w8n-iv'] === 'string'
        ? req.headers['x-w8n-iv'].slice(0, 64)
        : null;
    if (!encrypted || !iv) {
      res.status(400).json({
        error: 'Screen clip upload requires client-encrypted ciphertext and IV',
      });
      return;
    }

    const code = randomCode(8);
    const blobKey = `screen_${code}`;
    const filename = `w8n_screen_${code}.bin`;
    const ttlMs = env.DEFAULT_EXPIRY_HOURS * 60 * 60 * 1000;
    const now = Date.now();

    store.put<Buffer>('screen_rec_blob', blobKey, bodyBuf, ttlMs);

    store.put<MediaBlobMeta>(
      'screen_rec',
      code,
      {
        code,
        blobKey,
        mime: 'application/octet-stream',
        filename,
        size: bodyBuf.byteLength,
        encrypted: true,
        iv,
        createdAt: roundTimestampToMinute(now),
        expiresAt: roundTimestampToMinute(now + ttlMs),
      },
      ttlMs
    );

    res.status(201).json({
      success: true,
      code,
      size: bodyBuf.byteLength,
      encrypted: true,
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
    const violated = hasZeroKnowledgeViolation(req.body);
    if (violated) {
      res.status(400).json({
        error: `Client-encryption boundary violation: "${violated}" must never be sent to the server`,
      });
      return;
    }

    const { roomId, ciphertext, iv, state } = req.body || {};
    if (state !== undefined) {
      res.status(400).json({
        error: 'Plaintext whiteboard state is rejected. Encrypt snapshot in the browser with v1 (0x01) envelope.',
      });
      return;
    }

    if (!roomId || !isValidSymmetricEnvelopeB64(ciphertext, iv)) {
      res.status(400).json({
        error: 'Missing roomId or valid v1 (0x01) encrypted snapshot ciphertext and 24-byte iv',
      });
      return;
    }

    const cleanRoom = String(roomId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    const updatedAt = roundTimestampToMinute();
    store.put<EncryptedBoardSnapshotRecord>(
      'whiteboard',
      cleanRoom,
      {
        roomId: cleanRoom,
        ciphertext: String(ciphertext),
        iv: String(iv),
        updatedAt,
      },
      env.DEFAULT_EXPIRY_HOURS * 60 * 60 * 1000
    );
    res.setHeader('Cache-Control', 'no-store');
    res.json({ success: true, roomId: cleanRoom, updatedAt });
  }
);

whiteboardRouter.get('/snapshot/:roomId', (req: Request, res: Response) => {
  const cleanRoom = String(req.params.roomId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 64);
  const data = store.get<EncryptedBoardSnapshotRecord>('whiteboard', cleanRoom);
  if (!data || !data.ciphertext || !data.iv) {
    res.status(404).json({ error: 'No encrypted snapshot found' });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    success: true,
    roomId: data.roomId,
    ciphertext: data.ciphertext,
    iv: data.iv,
    updatedAt: data.updatedAt,
  });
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
    if (!roomId || !isValidSymmetricEnvelopeB64(encryptedTranscript, iv)) {
      res
        .status(400)
        .json({ error: 'Missing roomId or valid v1 (0x01) encryptedTranscript and iv' });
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
        iv: String(iv).slice(0, 64),
        createdAt: roundTimestampToMinute(),
      },
      24 * 60 * 60 * 1000
    );
    res.status(201).json({ success: true, archiveId: id });
  }
);
