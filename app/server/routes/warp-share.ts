import express, { type Request, type Response } from 'express';
import multer from 'multer';
import * as archiverPkg from 'archiver';
import crypto from 'node:crypto';
import { store } from '../store/memoryStore.js';
import {
  randomCode,
  sanitizeFilename,
  buildContentDisposition,
} from '../utils/http.js';

const router = express.Router();
const MAX_BYTES = Number(process.env.MAX_UPLOAD_BYTES) || 50 * 1024 * 1024; // 50 MB safe limit

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 5 },
});

interface StoredWarpFile {
  blobKey: string;
  originalname: string;
  size: number;
  mimeType: string;
  sha256: string;
  isEncrypted: boolean;
  iv: string | null;
}

interface WarpShareRecord {
  code: string;
  files: StoredWarpFile[];
  isEncrypted: boolean;
  iv: string | null;
  createdAt: number;
  expiresAt: number;
}

const handleUpload = (req: Request, res: Response): void => {
  const files = (req.files as Express.Multer.File[]) || [];
  if (!files.length) {
    res.status(400).json({ error: 'No files uploaded' });
    return;
  }

  const rawCode = String(req.body?.code || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  const code = rawCode.length >= 4 ? rawCode.slice(0, 24) : randomCode(6);
  const isEncrypted = req.body?.encrypted === 'true';
  const iv = req.body?.iv ? String(req.body.iv).slice(0, 64) : null;
  const ttlMs = 96 * 60 * 60 * 1000;
  const now = Date.now();
  const expiresAt = now + ttlMs;

  const storedFiles: StoredWarpFile[] = files.map((f, idx) => {
    const safeName = sanitizeFilename(f.originalname);
    const sha256 = crypto.createHash('sha256').update(f.buffer).digest('hex');
    const blobKey = `${code}_${idx}_${randomCode(6)}`;
    store.put<Buffer>('warp_blob', blobKey, f.buffer, ttlMs);
    return {
      blobKey,
      originalname: safeName,
      size: f.size,
      mimeType: f.mimetype || 'application/octet-stream',
      sha256,
      isEncrypted,
      iv,
    };
  });

  store.put<WarpShareRecord>(
    'warp_share',
    code,
    {
      code,
      files: storedFiles,
      isEncrypted,
      iv,
      createdAt: now,
      expiresAt,
    },
    ttlMs
  );

  res.json({
    success: true,
    code,
    id: code,
    encrypted: isEncrypted,
    isEncrypted,
    expiresAt,
    shortLink: `/api/v1/share/download/${code}`,
    sharePageUrl: `/files?code=${encodeURIComponent(code)}`,
    files: storedFiles.map((f) => ({
      fileName: f.originalname,
      fileSize: f.size,
      mimeType: f.mimeType,
      sha256: f.sha256,
      isEncrypted: f.isEncrypted,
    })),
  });
};

router.post('/send', upload.array('file'), handleUpload);
router.post('/upload', upload.array('file'), handleUpload);

const handleInfo = (req: Request, res: Response): void => {
  const cleanCode = String(req.params.code || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  const data = store.get<WarpShareRecord>('warp_share', cleanCode);
  if (!data) {
    res
      .status(404)
      .json({ found: false, error: 'Warp code not found or expired' });
    return;
  }

  const primary = data.files[0];
  res.json({
    found: true,
    code: data.code,
    fileName: primary?.originalname || `w8n_${data.code}.bin`,
    size: primary?.size || 0,
    mimeType: primary?.mimeType || 'application/octet-stream',
    sha256: primary?.sha256 || '',
    encrypted: data.isEncrypted,
    isEncrypted: data.isEncrypted,
    iv: data.iv,
    files: data.files.map((f) => ({
      fileName: f.originalname,
      fileSize: f.size,
      mimeType: f.mimeType,
      sha256: f.sha256,
    })),
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
    downloadUrl: `/api/v1/share/download/${data.code}`,
  });
};

router.get('/info/:code', handleInfo);
router.get('/check/:code', handleInfo);

router.get('/download/:code', async (req: Request, res: Response) => {
  const cleanCode = String(req.params.code || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '');
  const data = store.get<WarpShareRecord>('warp_share', cleanCode);
  if (!data) {
    res.status(404).send('Files not found or expired (96h TTL)');
    return;
  }

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (data.files.length === 1) {
    const f = data.files[0];
    const buf = store.get<Buffer>('warp_blob', f.blobKey);
    if (!buf) {
      res.status(404).send('Blob expired');
      return;
    }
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
  const createArchive = ((archiverPkg as unknown as { default?: typeof archiverPkg }).default ?? archiverPkg) as unknown as (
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
  await arc.finalize();
});

export default router;
