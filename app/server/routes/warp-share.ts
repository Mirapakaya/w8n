import express, { type Request, type Response } from 'express';
import multer from 'multer';
import * as archiverPkg from 'archiver';
import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { store } from '../store/memoryStore.js';
import {
  randomCode,
  sanitizeFilename,
  buildContentDisposition,
} from '../utils/http.js';

const router = express.Router();
const MAX_BYTES = env.MAX_UPLOAD_BYTES; // 25 MB default for 5-10% OCI Free-Tier RAM budget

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
}

export interface WarpShareRecord {
  code: string;
  files: StoredWarpFile[];
  totalSize: number;
  encrypted: boolean;
  iv: string | null;
  createdAt: number;
  expiresAt: number;
}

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

const handleUpload = async (req: Request, res: Response): Promise<void> => {
  try {
    const reqWithFiles = req as Request & {
      files?: Express.Multer.File[];
      file?: Express.Multer.File;
    };
    const files: Express.Multer.File[] =
      reqWithFiles.files && reqWithFiles.files.length > 0
        ? reqWithFiles.files
        : reqWithFiles.file
          ? [reqWithFiles.file]
          : [];

    if (files.length === 0) {
      res.status(400).json({ error: 'No files provided' });
      return;
    }

    const totalSize = files.reduce((acc, f) => acc + f.size, 0);
    if (totalSize > MAX_BYTES) {
      res.status(413).json({
        error: `Payload exceeds ${Math.round(MAX_BYTES / 1024 / 1024)}MB safety limit`,
      });
      return;
    }

    const code = createUniqueWarpCode();
    const ttlMs = env.DEFAULT_EXPIRY_HOURS * 3600 * 1000;
    const now = Date.now();
    const encrypted =
      req.body?.encrypted === 'true' || req.body?.encrypted === true;
    const iv =
      typeof req.body?.iv === 'string' ? req.body.iv.slice(0, 64) : null;

    const storedFiles: StoredWarpFile[] = files.map((file, idx) => {
      const safeName = sanitizeFilename(file.originalname || `file_${idx + 1}`);
      const sha256 = crypto
        .createHash('sha256')
        .update(file.buffer)
        .digest('hex');
      const blobKey = `${code}_${idx}`;

      store.put('warp_blob', blobKey, file.buffer, ttlMs);

      return {
        blobKey,
        originalname: safeName,
        size: file.size,
        mimeType: file.mimetype || 'application/octet-stream',
        sha256,
      };
    });

    const record: WarpShareRecord = {
      code,
      files: storedFiles,
      totalSize,
      encrypted,
      iv,
      createdAt: now,
      expiresAt: now + ttlMs,
    };

    store.put('warp_share', code, record, ttlMs);

    res.status(201).json({
      success: true,
      code,
      fileName:
        storedFiles.length === 1
          ? storedFiles[0].originalname
          : `w8n_Bundle_${code}.zip`,
      size: totalSize,
      sha256: storedFiles[0]?.sha256,
      encrypted,
      expiresAt: record.expiresAt,
      expiresIn: `${env.DEFAULT_EXPIRY_HOURS} hours`,
      downloadUrl: `/api/v1/share/download/${code}`,
    });
  } catch {
    res.status(500).json({ error: 'File transfer initialization failed' });
  }
};

router.post('/upload', upload.array('files', 5), handleUpload);
router.post('/send', upload.single('file'), handleUpload);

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
