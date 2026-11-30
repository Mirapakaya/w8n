import express from 'express';
import multer from 'multer';
import { TgUpload } from '../core/tgUpload.js';
import { tgIndex } from '../core/tgIndex.js';
import { CHANNELS } from '../config/telegram.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 100 * 1024 * 1024 } });

router.post('/save', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    const { buffer, originalname, mimetype } = req.file;
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const meta = await TgUpload.uploadFile(buffer, originalname, mimetype, CHANNELS.DB5);
    await tgIndex.add('converter', code, { code, fileMeta: meta, filename: originalname, size: buffer.length, mimetype, expiresAt: Date.now() + 96 * 3600 * 1000 });
    res.json({ code, link: `/api/convert/download/${code}` });
  } catch (e) {
    res.status(500).json({ error: 'Save failed: ' + e.message });
  }
});

router.get('/download/:code', async (req, res) => {
  try {
    const data = await tgIndex.get(req.params.code.toUpperCase());
    if (!data) return res.status(404).send('Not found or expired');
    const buf = await TgUpload.downloadFile(data.fileMeta);
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(data.filename)}"`);
    res.setHeader('Content-Type', data.mimetype || 'application/octet-stream');
    res.send(buf);
  } catch (e) {
    if (!res.headersSent) res.status(500).send('Download failed');
  }
});

export default router;
