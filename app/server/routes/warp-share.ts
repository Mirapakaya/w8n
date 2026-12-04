import express, { type Request, type Response } from 'express';
import * as archiverPkg from 'archiver';
import crypto from 'node:crypto';
import { z } from 'zod';
import { roundTimestampToMinute } from '@w8n/core';
import { env } from '../config/env.js';
import { store, blobStore } from '../store/sqliteStore.js';
import {
  randomCode,
  randomId,
  sanitizeFilename,
  buildContentDisposition,
} from '../utils/http.js';
import { hasZeroKnowledgeViolation } from './ghost-note.js';

const router = express.Router();
const MAX_BYTES = env.MAX_UPLOAD_BYTES; // 25 MB default upload budget
export const MAX_CHUNK_BYTES = 8 * 1024 * 1024; // 8 MB max chunk size

interface StoredWarpFile {
  blobKey: string;
  originalname: string;
  size: number;
  mimeType: string;
  sha256: string;
}

export interface WarpShareRecord {
  code: string;
  files: StoredWarpFile[];
  totalSize: number;
  encrypted: boolean;
  iv: string | null;
  burnAfterRead?: boolean;
  createdAt: number;
  expiresAt: number;
}

export interface WarpUploadSession {
  uploadId: string;
  fileName: string;
  mimeType: string;
  totalSize: number;
  chunkCount: number;
  receivedChunks: number[];
  encrypted: true;
  iv: string;
  ttlHours: number;
  burnAfterRead: boolean;
  createdAt: number;
  expiresAt: number;
}

const initUploadSchema = z.object({
  fileName: z.string().min(1).max(200).optional().default('ciphertext.bin'),
  mimeType: z.string().min(1).max(120).optional().default('application/octet-stream'),
  totalSize: z.number().int().min(1).max(MAX_BYTES),
  chunkCount: z.number().int().min(1).max(32),
  encrypted: z.literal(true),
  iv: z.string().min(8).max(64),
  ttlHours: z.number().min(1).max(96).optional().default(env.DEFAULT_EXPIRY_HOURS),
  burnAfterRead: z.boolean().optional().default(false),
});

function getParamCode(param: string | string[] | undefined): string {
  if (Array.isArray(param)) return param[0] || '';
  return param || '';
}

function createUniqueWarpCode(): string {
  for (let i = 0; i < 12; i++) {
    const code = randomCode(6);
    if (!store.get('warp_share', code)) {
      return code;
    }
  }
  return randomCode(8);
}

router.post(
  '/init',
  express.json({ limit: '64kb' }),
  (req: Request, res: Response) => {
    const violated = hasZeroKnowledgeViolation(req.body);
    if (violated) {
      res.status(400).json({
        error: `Client-encryption boundary violation: "${violated}" must never be sent to the server`,
      });
      return;
    }

    if (req.body?.encrypted !== true) {
      res.status(400).json({
        error: 'Share uploads accept client-encrypted ciphertext only (encrypted: true required)',
      });
      return;
    }

    const parsed = initUploadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid chunked upload initialization payload' });
      return;
    }

    const {
      fileName,
      mimeType,
      totalSize,
      chunkCount,
      iv,
      ttlHours,
      burnAfterRead,
    } = parsed.data;

    if (totalSize > blobStore.quotaBytes()) {
      res.status(413).json({ error: 'Upload exceeds server storage quota' });
      return;
    }

    const uploadId = randomId(16);
    const now = Date.now();
    const sessionTtlMs = 30 * 60 * 1000; // 30 minutes to complete resumable upload

    const session: WarpUploadSession = {
      uploadId,
      fileName: sanitizeFilename(fileName),
      mimeType,
      totalSize,
      chunkCount,
      receivedChunks: [],
      encrypted: true,
      iv,
      ttlHours,
      burnAfterRead,
      createdAt: roundTimestampToMinute(now),
      expiresAt: roundTimestampToMinute(now + sessionTtlMs),
    };

    store.put('warp_session', uploadId, session, sessionTtlMs);

    res.status(201).json({
      uploadId,
      maxChunkBytes: MAX_CHUNK_BYTES,
      chunkCount,
      expiresAt: session.expiresAt,
    });
  }
);

router.get('/status/:uploadId', (req: Request, res: Response) => {
  const uploadId = getParamCode(req.params.uploadId).replace(/[^a-zA-Z0-9_-]/g, '');
  const session = store.get<WarpUploadSession>('warp_session', uploadId);
  if (!session) {
    res.status(404).json({ error: 'Upload session not found or expired' });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    uploadId: session.uploadId,
    chunkCount: session.chunkCount,
    receivedChunks: session.receivedChunks,
    totalSize: session.totalSize,
    expiresAt: session.expiresAt,
  });
});

router.put(
  '/chunk/:uploadId/:index',
  express.raw({
    type: ['application/octet-stream', '*/*'],
    limit: MAX_CHUNK_BYTES,
  }),
  (req: Request, res: Response) => {
    const uploadId = getParamCode(req.params.uploadId).replace(/[^a-zA-Z0-9_-]/g, '');
    const index = Number(getParamCode(req.params.index));
    const session = store.get<WarpUploadSession>('warp_session', uploadId);
    if (!session) {
      res.status(404).json({ error: 'Upload session not found or expired' });
      return;
    }

    if (!Number.isInteger(index) || index < 0 || index >= session.chunkCount) {
      res.status(400).json({ error: 'Invalid chunk index' });
      return;
    }

    const bodyBuf = Buffer.isBuffer(req.body) ? req.body : null;
    if (!bodyBuf || bodyBuf.byteLength === 0) {
      res.status(400).json({ error: 'Empty or non-binary chunk body' });
      return;
    }

    if (bodyBuf.byteLength > MAX_CHUNK_BYTES) {
      res.status(413).json({ error: 'Chunk exceeds 8 MB limit' });
      return;
    }

    const chunkKey = `${uploadId}_${index}`;
    const remainingTtl = Math.max(60_000, session.expiresAt - Date.now());
    store.put('warp_chunk', chunkKey, bodyBuf, remainingTtl);

    if (!session.receivedChunks.includes(index)) {
      session.receivedChunks.push(index);
      session.receivedChunks.sort((a, b) => a - b);
      store.put('warp_session', uploadId, session, remainingTtl);
    }

    res.json({
      uploadId,
      index,
      received: bodyBuf.byteLength,
      receivedChunks: session.receivedChunks,
    });
  }
);

router.post(
  '/complete/:uploadId',
  express.json({ limit: '16kb' }),
  (req: Request, res: Response) => {
    const uploadId = getParamCode(req.params.uploadId).replace(/[^a-zA-Z0-9_-]/g, '');
    const session = store.get<WarpUploadSession>('warp_session', uploadId);
    if (!session) {
      res.status(404).json({ error: 'Upload session not found or expired' });
      return;
    }

    if (session.receivedChunks.length !== session.chunkCount) {
      res.status(400).json({
        error: `Missing chunks: received ${session.receivedChunks.length} of ${session.chunkCount}`,
        receivedChunks: session.receivedChunks,
      });
      return;
    }

    const buffers: Buffer[] = [];
    let actualTotal = 0;
    for (let i = 0; i < session.chunkCount; i++) {
      const chunkKey = `${uploadId}_${i}`;
      const chunkBuf = store.get<Buffer>('warp_chunk', chunkKey);
      if (!chunkBuf) {
        res.status(400).json({ error: `Chunk ${i} missing from blob store` });
        return;
      }
      buffers.push(chunkBuf);
      actualTotal += chunkBuf.byteLength;
    }

    for (let i = 0; i < session.chunkCount; i++) {
      store.delete('warp_chunk', `${uploadId}_${i}`);
    }
    store.delete('warp_session', uploadId);

    if (actualTotal > MAX_BYTES) {
      res.status(413).json({
        error: `Assembled payload exceeds ${Math.round(MAX_BYTES / 1024 / 1024)}MB limit`,
      });
      return;
    }

    const fullBuffer = Buffer.concat(buffers, actualTotal);
    const sha256 = crypto.createHash('sha256').update(fullBuffer).digest('hex');
    const code = createUniqueWarpCode();
    const ttlMs = Math.min(96, Math.max(1, session.ttlHours)) * 3600 * 1000;
    const now = Date.now();
    const blobKey = `${code}_0`;

    store.put('warp_blob', blobKey, fullBuffer, ttlMs);

    const storedFile: StoredWarpFile = {
      blobKey,
      originalname: session.fileName,
      size: fullBuffer.byteLength,
      mimeType: session.mimeType,
      sha256,
    };

    const record: WarpShareRecord = {
      code,
      files: [storedFile],
      totalSize: fullBuffer.byteLength,
      encrypted: true,
      iv: session.iv,
      burnAfterRead: session.burnAfterRead,
      createdAt: roundTimestampToMinute(now),
      expiresAt: roundTimestampToMinute(now + ttlMs),
    };

    store.put('warp_share', code, record, ttlMs);

    res.status(201).json({
      success: true,
      code,
      fileName: storedFile.originalname,
      size: fullBuffer.byteLength,
      sha256,
      encrypted: true,
      burnAfterRead: session.burnAfterRead,
      expiresAt: record.expiresAt,
      expiresIn: `${session.ttlHours} hours`,
      downloadUrl: `/api/v1/share/download/${code}`,
    });
  }
);

const handleRawBinaryUpload = (req: Request, res: Response): void => {
  const encryptedHeader = req.headers['x-w8n-encrypted'];
  const ivHeader =
    typeof req.headers['x-w8n-iv'] === 'string'
      ? req.headers['x-w8n-iv'].slice(0, 64)
      : '';
  if (encryptedHeader !== 'true' || !ivHeader) {
    res.status(400).json({
      error:
        'Share uploads accept client-encrypted ciphertext only (x-w8n-encrypted: true and x-w8n-iv headers required)',
    });
    return;
  }

  const bodyBuf = Buffer.isBuffer(req.body) ? req.body : null;
  if (!bodyBuf || bodyBuf.byteLength === 0) {
    res.status(400).json({ error: 'No ciphertext bytes provided' });
    return;
  }

  if (bodyBuf.byteLength > MAX_CHUNK_BYTES) {
    res.status(413).json({
      error: 'Single-shot upload exceeds 8 MB; use chunked /share/init flow',
    });
    return;
  }

  const rawName =
    typeof req.headers['x-w8n-filename'] === 'string'
      ? decodeURIComponent(req.headers['x-w8n-filename'])
      : 'ciphertext.bin';
  const safeName = sanitizeFilename(rawName);
  const mimeType =
    typeof req.headers['x-w8n-mime'] === 'string'
      ? req.headers['x-w8n-mime'].slice(0, 120)
      : 'application/octet-stream';
  const ttlHours = Math.min(
    96,
    Math.max(1, Number(req.headers['x-w8n-ttl-hours']) || env.DEFAULT_EXPIRY_HOURS)
  );
  const burnAfterRead = req.headers['x-w8n-burn'] === 'true';

  const code = createUniqueWarpCode();
  const ttlMs = ttlHours * 3600 * 1000;
  const now = Date.now();
  const blobKey = `${code}_0`;
  const sha256 = crypto.createHash('sha256').update(bodyBuf).digest('hex');

  store.put('warp_blob', blobKey, bodyBuf, ttlMs);

  const storedFile: StoredWarpFile = {
    blobKey,
    originalname: safeName,
    size: bodyBuf.byteLength,
    mimeType,
    sha256,
  };

  const record: WarpShareRecord = {
    code,
    files: [storedFile],
    totalSize: bodyBuf.byteLength,
    encrypted: true,
    iv: ivHeader,
    burnAfterRead,
    createdAt: roundTimestampToMinute(now),
    expiresAt: roundTimestampToMinute(now + ttlMs),
  };

  store.put('warp_share', code, record, ttlMs);

  res.status(201).json({
    success: true,
    code,
    fileName: safeName,
    size: bodyBuf.byteLength,
    sha256,
    encrypted: true,
    burnAfterRead,
    expiresAt: record.expiresAt,
    expiresIn: `${ttlHours} hours`,
    downloadUrl: `/api/v1/share/download/${code}`,
  });
};

router.post(
  '/upload',
  express.raw({
    type: ['application/octet-stream', '*/*'],
    limit: MAX_CHUNK_BYTES,
  }),
  handleRawBinaryUpload
);
router.post(
  '/send',
  express.raw({
    type: ['application/octet-stream', '*/*'],
    limit: MAX_CHUNK_BYTES,
  }),
  handleRawBinaryUpload
);

const handleReceiveMeta = (req: Request, res: Response): void => {
  const cleanCode = getParamCode(req.params.code)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const data = store.get<WarpShareRecord>('warp_share', cleanCode);
  if (!data) {
    res.status(404).json({ error: 'Invalid or expired 6-digit code' });
    return;
  }

  res.setHeader('Cache-Control', 'no-store');
  res.json({
    code: cleanCode,
    fileName:
      data.files.length === 1
        ? data.files[0].originalname
        : `w8n_${cleanCode}.zip`,
    size: data.totalSize,
    mimeType:
      data.files.length === 1 ? data.files[0].mimeType : 'application/zip',
    sha256: data.files[0]?.sha256 || null,
    encrypted: Boolean(data.encrypted),
    iv: data.iv || null,
    burnAfterRead: Boolean(data.burnAfterRead),
    fileCount: data.files.length,
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
    downloadUrl: `/api/v1/share/download/${cleanCode}`,
  });
};

router.get('/receive/:code', handleReceiveMeta);
router.get('/meta/:code', handleReceiveMeta);
router.get('/info/:code', handleReceiveMeta);

router.get('/download/:code', async (req: Request, res: Response) => {
  const cleanCode = getParamCode(req.params.code)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const data = store.get<WarpShareRecord>('warp_share', cleanCode);
  if (!data) {
    res.status(404).send('Files not found or expired (96h TTL)');
    return;
  }

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const burnNow = (): void => {
    if (data.burnAfterRead) {
      for (const f of data.files) {
        store.delete('warp_blob', f.blobKey);
      }
      store.delete('warp_share', cleanCode);
    }
  };

  if (data.files.length === 1) {
    const f = data.files[0];
    const buf = store.get<Buffer>('warp_blob', f.blobKey);
    if (!buf) {
      res.status(404).send('Blob expired');
      return;
    }
    burnNow();
    res.setHeader(
      'Content-Disposition',
      buildContentDisposition(f.originalname, 'attachment')
    );
    res.setHeader('Content-Type', f.mimeType || 'application/octet-stream');
    res.setHeader('Content-Length', String(buf.length));
    res.send(buf);
    return;
  }

  res.setHeader(
    'Content-Disposition',
    buildContentDisposition(`w8n_${cleanCode}.zip`, 'attachment')
  );
  res.setHeader('Content-Type', 'application/zip');
  const createArchive = ((archiverPkg as unknown as { default?: typeof archiverPkg }).default ??
    archiverPkg) as unknown as (
    format: 'zip',
    options: { zlib: { level: number } }
  ) => archiverPkg.Archiver;
  const arc = createArchive('zip', { zlib: { level: 6 } });
  arc.pipe(res);
  for (const f of data.files) {
    const buf = store.get<Buffer>('warp_blob', f.blobKey);
    if (buf) {
      arc.append(buf, { name: sanitizeFilename(f.originalname) });
    }
  }
  burnNow();
  await arc.finalize();
});

router.delete('/:code', (req: Request, res: Response) => {
  const cleanCode = getParamCode(req.params.code)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const data = store.get<WarpShareRecord>('warp_share', cleanCode);
  if (!data) {
    res.status(404).json({ error: 'Warp Share already burned or expired' });
    return;
  }
  for (const f of data.files) {
    store.delete('warp_blob', f.blobKey);
  }
  store.delete('warp_share', cleanCode);
  res.json({ burned: true, code: cleanCode });
});

export default router;
