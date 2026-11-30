import express from 'express';
import multer from 'multer';
import { TgUpload } from '../core/tgUpload.js';
import { tgIndex } from '../core/tgIndex.js';
import { CHANNELS } from '../config/telegram.js';
import QRCode from 'qrcode';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// Generate QR inline (data URL) — no storage needed
router.post('/generate', async (req, res) => {
  try {
    const { text, options } = req.body;
    if (!text) return res.status(400).json({ error: 'Text required' });
    const dataUrl = await QRCode.toDataURL(text, { width: 400, margin: 2, ...(options || {}) });
    res.json({ dataUrl });
  } catch (e) {
    res.status(500).json({ error: 'QR generation failed' });
  }
});

// Save QR image to TG for download link
router.post('/save', upload.single('imageBytes'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const meta = await TgUpload.uploadFile(req.file.buffer, 'qrcode.png', 'image/png', CHANNELS.DB5);
    await tgIndex.add('qr_maker', code, { code, text: req.body.text, fileMeta: meta, expiresAt: Date.now() + 96 * 3600 * 1000 });
    res.json({ code, downloadLink: `/api/qr/download/${code}` });
  } catch (e) {
    res.status(500).json({ error: 'Save failed: ' + e.message });
  }
});

router.get('/download/:code', async (req, res) => {
  try {
    const data = await tgIndex.get(req.params.code.toUpperCase());
    if (!data) return res.status(404).send('Not found or expired');
    const buf = await TgUpload.downloadFile(data.fileMeta);
    res.setHeader('Content-Disposition', 'attachment; filename="qrcode.png"');
    res.setHeader('Content-Type', 'image/png');
    res.send(buf);
  } catch (e) {
    if (!res.headersSent) res.status(500).send('Download failed');
  }
});

export default router;
