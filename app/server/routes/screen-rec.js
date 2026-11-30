import express from 'express';
import multer from 'multer';
import { TgUpload } from '../core/tgUpload.js';
import { tgIndex } from '../core/tgIndex.js';
import { CHANNELS } from '../config/telegram.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 500 * 1024 * 1024 } });

router.post('/save', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    const { buffer, size, mimetype } = req.file;
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const meta = await TgUpload.uploadFile(buffer, 'screen.webm', mimetype, CHANNELS.DB4);
    await tgIndex.add('screen_rec', code, { code, fileMeta: meta, fileSize: size, createdAt: Date.now(), expiresAt: Date.now() + 96 * 3600 * 1000 });
    res.json({ code, link: `/api/screenrec/${code}` });
  } catch (e) {
    console.error('[ScreenRec] Save error:', e);
    res.status(500).json({ error: 'Save failed: ' + e.message });
  }
});

router.get('/:code', async (req, res) => {
  try {
    const data = await tgIndex.get(req.params.code.toUpperCase());
    if (!data) return res.status(404).send('Recording not found or expired');
    const buf = await TgUpload.downloadFile(data.fileMeta);
    res.setHeader('Content-Type', data.fileMeta.mimeType || 'video/webm');
    res.setHeader('Content-Length', buf.length);
    res.send(buf);
  } catch (e) {
    if (!res.headersSent) res.status(500).send('Get failed');
  }
});

export default router;
