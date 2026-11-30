import express from 'express';
import { TgUpload } from '../core/tgUpload.js';
import { tgIndex } from '../core/tgIndex.js';
import { CHANNELS } from '../config/telegram.js';
import multer from 'multer';
import archiver from 'archiver';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024 * 1024, files: 10 }, // 1 GB, 10 files max
});

// ── Upload ──
router.post('/upload', upload.array('file'), async (req, res) => {
  try {
    const files = req.files;
    if (!files?.length) return res.status(400).json({ error: 'No files' });

    const code      = (req.body.code || Math.random().toString(36).substring(2, 8)).toUpperCase();
    const expiresAt = Date.now() + 96 * 60 * 60 * 1000;
    const uploaded  = [];

    for (const file of files) {
      const meta = await TgUpload.uploadFile(file.buffer, file.originalname, file.mimetype, CHANNELS.DB1);
      uploaded.push({ ...meta, originalname: file.originalname, size: file.size });
    }

    await tgIndex.add('warp_share', code, { code, files: uploaded, createdAt: Date.now(), expiresAt });

    res.json({
      success: true,
      code,
      id: code,
      shortLink: `/api/share/download/${code}`,
      files: uploaded.map(f => ({ fileName: f.originalname, fileSize: f.size })),
    });
  } catch (e) {
    console.error('[WarpShare] Upload error:', e);
    res.status(500).json({ error: 'Upload failed: ' + e.message });
  }
});

// ── Check if code exists ──
router.get('/check/:code', async (req, res) => {
  try {
    const data = await tgIndex.get(req.params.code.toUpperCase());
    if (!data) return res.json({ found: false });
    res.json({
      found: true,
      files: data.files.map(f => ({ fileName: f.originalname, fileSize: f.size })),
      expiresAt: data.expiresAt,
    });
  } catch (e) {
    res.status(500).json({ error: 'Check failed' });
  }
});

// ── Download (single file or ZIP) ──
router.get('/download/:code', async (req, res) => {
  try {
    const data = await tgIndex.get(req.params.code.toUpperCase());
    if (!data) return res.status(404).send('Files not found or expired (96h)');

    if (data.files.length === 1) {
      const f = data.files[0];
      const buf = await TgUpload.downloadFile(f);
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(f.originalname)}"`);
      res.setHeader('Content-Type', f.mimeType || 'application/octet-stream');
      res.setHeader('Content-Length', buf.length);
      res.send(buf);
    } else {
      res.setHeader('Content-Disposition', `attachment; filename="warpshare_${req.params.code}.zip"`);
      res.setHeader('Content-Type', 'application/zip');
      const arc = archiver('zip', { zlib: { level: 6 } });
      arc.pipe(res);
      for (const f of data.files) {
        const buf = await TgUpload.downloadFile(f);
        arc.append(buf, { name: f.originalname });
      }
      await arc.finalize();
    }
  } catch (e) {
    console.error('[WarpShare] Download error:', e);
    if (!res.headersSent) res.status(500).send('Download failed');
  }
});

export default router;
