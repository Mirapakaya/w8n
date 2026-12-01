import express, { type Request, type Response } from 'express';
import multer from 'multer';
import { store } from '../store/memoryStore.js';
import { randomCode, buildContentDisposition } from '../utils/http.js';

export const voiceRouter = express.Router();
export const screenRouter = express.Router();
export const whiteboardRouter = express.Router();
export const secretChatRouter = express.Router();
export const qrRouter = express.Router();

const voiceUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

const screenUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

interface MediaBlobRecord {
  code: string;
  buffer: Buffer;
  mime: string;
  filename: string;
}

voiceRouter.post(
  '/upload',
  voiceUpload.single('audioBytes'),
  (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: 'No audio payload received' });
      return;
    }
    const code = randomCode(8);
    const filename = `w8n_memo_${code}.webm`;
    store.put<MediaBlobRecord>(
      'voice_memo',
      code,
      {
        code,
        buffer: req.file.buffer,
        mime: req.file.mimetype || 'audio/webm',
        filename,
      },
      96 * 60 * 60 * 1000
    );
    res.json({
      success: true,
      code,
      url: `/api/v1/voice/play/${code}`,
    });
  }
);

voiceRouter.get('/play/:code', (req: Request, res: Response) => {
  const code = String(req.params.code || '').replace(/[^A-Z0-9_-]/gi, '');
  const item = store.get<MediaBlobRecord>('voice_memo', code);
  if (!item) {
    res.status(404).json({ error: 'Memo expired or invalid' });
    return;
  }
  res.setHeader('Content-Type', item.mime);
  res.setHeader(
    'Content-Disposition',
    buildContentDisposition(item.filename, 'inline')
  );
  res.send(item.buffer);
});

screenRouter.post(
  '/upload',
  screenUpload.single('videoBytes'),
  (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: 'No video payload received' });
      return;
    }
    const code = randomCode(8);
    const filename = `w8n_screen_${code}.webm`;
    store.put<MediaBlobRecord>(
      'screen_rec',
      code,
      {
        code,
        buffer: req.file.buffer,
        mime: req.file.mimetype || 'video/webm',
        filename,
      },
      96 * 60 * 60 * 1000
    );
    res.json({
      success: true,
      code,
      url: `/api/v1/screen/watch/${code}`,
    });
  }
);

screenRouter.get('/watch/:code', (req: Request, res: Response) => {
  const code = String(req.params.code || '').replace(/[^A-Z0-9_-]/gi, '');
  const item = store.get<MediaBlobRecord>('screen_rec', code);
  if (!item) {
    res.status(404).json({ error: 'Recording expired or invalid' });
    return;
  }
  res.setHeader('Content-Type', item.mime);
  res.setHeader(
    'Content-Disposition',
    buildContentDisposition(item.filename, 'inline')
  );
  res.send(item.buffer);
});

whiteboardRouter.post(
  '/snapshot',
  express.json({ limit: '512kb' }),
  (req: Request, res: Response) => {
    const { roomId, state } = req.body || {};
    if (!roomId || !state) {
      res.status(400).json({ error: 'Missing roomId or canvas state' });
      return;
    }
    store.put('whiteboard', String(roomId), { roomId, state }, 96 * 60 * 60 * 1000);
    res.json({ success: true });
  }
);

whiteboardRouter.get('/snapshot/:roomId', (req: Request, res: Response) => {
  const data = store.get<{ state: unknown }>(
    'whiteboard',
    String(req.params.roomId || '')
  );
  if (!data) {
    res.status(404).json({ error: 'No snapshot found' });
    return;
  }
  res.json({ success: true, state: data.state });
});

secretChatRouter.post(
  '/archive',
  express.json({ limit: '512kb' }),
  (req: Request, res: Response) => {
    const { roomId, encryptedTranscript, iv } = req.body || {};
    if (!roomId || !encryptedTranscript) {
      res
        .status(400)
        .json({ error: 'Missing roomId or encryptedTranscript' });
      return;
    }
    const id = randomCode(8);
    store.put(
      'chat_archive',
      id,
      { id, roomId, encryptedTranscript, iv: iv || null },
      24 * 60 * 60 * 1000
    );
    res.json({ success: true, archiveId: id });
  }
);
