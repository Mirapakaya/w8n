import express from 'express';
import multer from 'multer';
import { TgUpload } from '../core/tgUpload.js';
import { tgIndex } from '../core/tgIndex.js';
import { CHANNELS } from '../config/telegram.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024 * 1024 }, // 1 GB
});

// Upload file for a chat room
router.post('/:room/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    const { room } = req.params;
    const { buffer, mimetype, originalname, size } = req.file;
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();

    const meta = await TgUpload.uploadFile(buffer, originalname, mimetype, CHANNELS.DB2);

    await tgIndex.add('chat_file', code, {
      code, room, fileMeta: meta, originalname, size,
      createdAt: Date.now(), expiresAt: Date.now() + 96 * 60 * 60 * 1000,
    });

    res.json({ success: true, code, downloadLink: `/api/secret-chat/download/${code}` });
  } catch (e) {
    console.error('[SecretChat] Upload error:', e);
    res.status(500).json({ error: 'Upload failed: ' + e.message });
  }
});

// Download a chat file by code
router.get('/download/:code', async (req, res) => {
  try {
    const data = await tgIndex.get(req.params.code.toUpperCase());
    if (!data) return res.status(404).send('File not found or expired');

    const buf = await TgUpload.downloadFile(data.fileMeta);
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(data.originalname)}"`);
    res.setHeader('Content-Type', data.fileMeta.mimeType || 'application/octet-stream');
    res.setHeader('Content-Length', buf.length);
    res.send(buf);
  } catch (e) {
    console.error('[SecretChat] Download error:', e);
    if (!res.headersSent) res.status(500).send('Download failed');
  }
});

// Serve inline (for images/audio/video in chat — no download header)
router.get('/view/:code', async (req, res) => {
  try {
    const data = await tgIndex.get(req.params.code.toUpperCase());
    if (!data) return res.status(404).send('Not found');

    const buf = await TgUpload.downloadFile(data.fileMeta);
    res.setHeader('Content-Type', data.fileMeta.mimeType || 'application/octet-stream');
    res.setHeader('Content-Length', buf.length);
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.send(buf);
  } catch (e) {
    if (!res.headersSent) res.status(500).send('Load failed');
  }
});

export default router;
