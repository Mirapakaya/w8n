import express from 'express';
import { TgUpload } from '../core/tgUpload.js';
import { tgIndex } from '../core/tgIndex.js';
import { CHANNELS } from '../config/telegram.js';

const router = express.Router();

router.post('/save', async (req, res) => {
  try {
    const { htmlString } = req.body;
    if (!htmlString) return res.status(400).json({ error: 'No content' });
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const buf = Buffer.from(htmlString, 'utf-8');
    const meta = await TgUpload.uploadFile(buf, 'portfolio.html', 'text/html', CHANNELS.DB5);
    await tgIndex.add('portfolio', code, { code, fileMeta: meta, createdAt: Date.now(), expiresAt: Date.now() + 96 * 3600 * 1000 });
    res.json({ code, previewUrl: `/portfolio/${code}` });
  } catch (e) {
    res.status(500).json({ error: 'Save failed: ' + e.message });
  }
});

router.get('/:code', async (req, res) => {
  try {
    const data = await tgIndex.get(req.params.code.toUpperCase());
    if (!data) return res.status(404).send('Portfolio not found or expired');
    const buf = await TgUpload.downloadFile(data.fileMeta);
    res.setHeader('Content-Type', 'text/html');
    res.send(buf);
  } catch (e) {
    if (!res.headersSent) res.status(500).send('Load failed');
  }
});

export default router;
