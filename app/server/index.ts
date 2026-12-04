import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Server as SocketIOServer, type Socket } from 'socket.io';
import compression from 'compression';
import hpp from 'hpp';

import { env } from './config/env.js';
import { securityMiddleware } from './middleware/security.js';
import { logger, requestLogger } from './middleware/logger.js';
import {
  createActionLimiter,
  readActionLimiter,
} from './middleware/rateLimit.js';
import { powChallengeHandler, powMiddleware } from './middleware/pow.js';
import { store, blobStore } from './store/sqliteStore.js';
import { hasZeroKnowledgeViolation } from './routes/ghost-note.js';

import ghostNoteRoutes from './routes/ghost-note.js';
import warpShareRoutes from './routes/warp-share.js';
import textDropRoutes from './routes/text-drop.js';
import trimLinkRoutes from './routes/trim-link.js';
import burnerMailRoutes from './routes/burner-mail.js';
import {
  voiceRouter,
  screenRouter,
  whiteboardRouter,
  secretChatRouter,
} from './routes/media-blobs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const app = express();
export const server = http.createServer(app);

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(securityMiddleware);

app.use(
  compression({
    level: 4,
    threshold: 1024,
    filter: (req: Request, _res: Response) => {
      const p = req.path || '';
      if (
        p.startsWith('/api/v1/share/download') ||
        p.startsWith('/api/share/download') ||
        p.startsWith('/api/v1/ghost/read') ||
        p.startsWith('/api/v1/voice/play') ||
        p.startsWith('/api/v1/screen/watch')
      ) {
        return false;
      }
      return true;
    },
  })
);
app.use(hpp());

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

app.use(requestLogger);

const MAX_ROOM_PARTICIPANTS = 16;
const SOCKET_WINDOW_MS = 5000;
const SOCKET_MAX_EVENTS = 25;

const io = new SocketIOServer(server, {
  maxHttpBufferSize: 256 * 1024,
  cors: {
    origin: false,
  },
});

const sanitizeRoomId = (room: unknown): string | null => {
  if (!room || typeof room !== 'string') return null;
  const cleaned = room.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned.length >= 2 ? cleaned : null;
};

const isRoomMember = (socket: Socket, room: unknown): string | null => {
  const clean = sanitizeRoomId(room);
  if (!clean) return null;
  return socket.rooms.has(clean) ? clean : null;
};

io.on('connection', (socket: Socket) => {
  let eventCount = 0;
  let windowResetAt = Date.now() + SOCKET_WINDOW_MS;

  const allowSocketEvent = (): boolean => {
    const now = Date.now();
    if (now >= windowResetAt) {
      eventCount = 1;
      windowResetAt = now + SOCKET_WINDOW_MS;
      return true;
    }
    eventCount += 1;
    return eventCount <= SOCKET_MAX_EVENTS;
  };

  socket.on('join-room', (rawRoom: unknown) => {
    if (!allowSocketEvent()) return;
    const room = sanitizeRoomId(rawRoom);
    if (!room) return;
    const currentRoom = io.sockets.adapter.rooms.get(room);
    if (currentRoom && currentRoom.size >= MAX_ROOM_PARTICIPANTS) {
      socket.emit('room-full', { room, maxParticipants: MAX_ROOM_PARTICIPANTS });
      return;
    }
    socket.join(room);
    socket.to(room).emit('user-joined', { id: socket.id });
  });

  socket.on('chat-msg', (payload: Record<string, unknown>) => {
    if (!allowSocketEvent()) return;
    if (hasZeroKnowledgeViolation(payload)) return;
    const room = isRoomMember(socket, payload?.room);
    if (!room) return;
    socket.to(room).emit('chat-msg', {
      id: String(payload.id || ''),
      sender: String(payload.sender || 'anon').slice(0, 40),
      text: String(payload.text || '').slice(0, 32000),
      encrypted: Boolean(payload.encrypted),
      iv: payload.iv ? String(payload.iv).slice(0, 64) : undefined,
      fileUrl: payload.fileUrl ? String(payload.fileUrl).slice(0, 256) : undefined,
      fileName: payload.fileName ? String(payload.fileName).slice(0, 180) : undefined,
      timestamp: Date.now(),
    });
  });

  socket.on('rtc-signal', (payload: Record<string, unknown>) => {
    if (!allowSocketEvent()) return;
    const room = isRoomMember(socket, payload?.room);
    if (!room) return;
    socket.to(room).emit('rtc-signal', {
      from: socket.id,
      signal: String(payload.signal || '').slice(0, 32000),
    });
  });

  socket.on('nuke-room', (rawRoom: unknown) => {
    if (!allowSocketEvent()) return;
    const room = isRoomMember(socket, rawRoom);
    if (!room) return;
    io.to(room).emit('room-nuked');
  });

  socket.on('wb-draw', (stroke: Record<string, unknown>) => {
    if (!allowSocketEvent()) return;
    const room = isRoomMember(socket, stroke?.room);
    if (!room) return;
    socket.to(room).emit('wb-draw', {
      x0: Number(stroke.x0) || 0,
      y0: Number(stroke.y0) || 0,
      x1: Number(stroke.x1) || 0,
      y1: Number(stroke.y1) || 0,
      color: String(stroke.color || '#e1394b').slice(0, 16),
      size: Math.min(Math.max(Number(stroke.size) || 2, 1), 32),
    });
  });

  socket.on('wb-clear', (rawRoom: unknown) => {
    if (!allowSocketEvent()) return;
    const room = isRoomMember(socket, rawRoom);
    if (!room) return;
    socket.to(room).emit('wb-clear');
  });
});

const healthHandler = (_req: Request, res: Response): void => {
  const mem = process.memoryUsage();
  res.json({
    status: 'ok',
    service: 'w8n',
    version: '2.0.0',
    storage: 'sqlite-wal+filesystem-blobs',
    memoryRssMb: Math.round((mem.rss / (1024 * 1024)) * 10) / 10,
    heapUsedMb: Math.round((mem.heapUsed / (1024 * 1024)) * 10) / 10,
    blobBytesUsed: blobStore.totalBytesUsed(),
    blobQuotaBytes: blobStore.quotaBytes(),
  });
};

app.get('/healthz', healthHandler);
app.get('/api/health', healthHandler);
app.get('/api/v1/health', healthHandler);

const configHandler = (_req: Request, res: Response): void => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    service: 'w8n',
    version: '2.0.0',
    powEnabled: true,
    powBaseDifficulty: env.POW_BASE_DIFFICULTY,
    maxUploadBytes: env.MAX_UPLOAD_BYTES,
    maxChunkBytes: 8 * 1024 * 1024,
    maxStorageBytes: env.MAX_STORAGE_BYTES,
    defaultExpiryHours: env.DEFAULT_EXPIRY_HOURS,
    clientCompression: 'gzip-w8nz-envelope',
  });
};

app.get('/api/v1/config', configHandler);
app.get('/api/config', configHandler);

app.get('/.well-known/security.txt', (_req: Request, res: Response) => {
  res.type('text/plain').send(
    [
      'Contact: https://w8n.pw/about/general',
      'Preferred-Languages: en',
      'Canonical: https://w8n.pw/.well-known/security.txt',
      'Policy: https://w8n.pw/about/privacy',
      'Expires: 2027-12-31T23:59:59.000Z',
    ].join('\n')
  );
});

const openApiHandler = (_req: Request, res: Response): void => {
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.json({
    openapi: '3.1.0',
    info: {
      title: 'w8n Ephemeral Utilities API',
      version: '2.0.0',
      description:
        'Same-origin REST & WebSocket API for w8n (https://w8n.pw), operated by Phireox Technologies Pvt Ltd.',
      contact: {
        name: 'Phireox Technologies Pvt Ltd',
        url: 'https://w8n.pw/about/general',
      },
    },
    servers: [{ url: 'https://w8n.pw', description: 'Primary Production Domain' }],
    paths: {
      '/api/v1/health': {
        get: { summary: 'System health and resource budget status' },
      },
      '/api/v1/config': {
        get: { summary: 'Public runtime configuration and quota limits' },
      },
      '/api/v1/pow/challenge': {
        get: { summary: 'Issue HMAC-signed single-use SHA-256 Proof-of-Work challenge' },
      },
      '/api/v1/ghost/create': {
        post: { summary: 'Store client-encrypted Ghost Note ciphertext and IV' },
      },
      '/api/v1/ghost/peek/{code}': {
        get: { summary: 'Inspect Ghost Note read count and expiry without burning' },
      },
      '/api/v1/ghost/read/{code}': {
        post: { summary: 'Retrieve Ghost Note ciphertext and increment/burn read counter' },
      },
      '/api/v1/share/init': {
        post: { summary: 'Initialize chunked resumable encrypted file upload (<=8MB chunks)' },
      },
      '/api/v1/share/chunk/{uploadId}/{index}': {
        put: { summary: 'Upload raw ciphertext chunk for an active upload session' },
      },
      '/api/v1/share/complete/{uploadId}': {
        post: { summary: 'Assemble chunks and allocate 6-digit pickup code' },
      },
      '/api/v1/share/info/{code}': {
        get: { summary: 'Inspect Warp Share file metadata by 6-digit pickup code' },
      },
      '/api/v1/share/download/{code}': {
        get: { summary: 'Download Warp Share ciphertext stream' },
      },
      '/api/v1/drop': {
        post: { summary: 'Create client-encrypted Text Drop snippet' },
      },
      '/api/v1/drop/{code}': {
        get: { summary: 'Retrieve Text Drop snippet' },
      },
      '/api/v1/link/shorten': {
        post: { summary: 'Create SSRF-validated Trim Link short URL' },
      },
      '/api/v1/mail/generate': {
        post: { summary: 'Allocate disposable Burner Mail inbox session' },
      },
      '/api/v1/mail/inbox': {
        get: { summary: 'List messages in active Burner Mail inbox' },
      },
      '/api/v1/mail/simulate': {
        post: { summary: 'Deliver simulated OTP verification message to sandbox inbox' },
      },
    },
  });
};

app.get('/api/openapi.json', openApiHandler);
app.get('/api/v1/openapi.json', openApiHandler);

const apiRouter = express.Router();

apiRouter.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'POST' || req.method === 'DELETE' || req.method === 'PUT') {
    createActionLimiter.middleware()(req, res, next);
    return;
  }
  readActionLimiter.middleware()(req, res, next);
});

apiRouter.get('/pow/challenge', powChallengeHandler);
apiRouter.use(powMiddleware);

apiRouter.use('/ghost', ghostNoteRoutes);
apiRouter.use('/share', warpShareRoutes);
apiRouter.use('/warp', warpShareRoutes);
apiRouter.use('/drop', textDropRoutes);
apiRouter.use('/paste', textDropRoutes);
apiRouter.use('/link', trimLinkRoutes);
apiRouter.use('/links', trimLinkRoutes);
apiRouter.use('/mail', burnerMailRoutes);
apiRouter.use('/burner-mail', burnerMailRoutes);
apiRouter.use('/voice', voiceRouter);
apiRouter.use('/screen', screenRouter);
apiRouter.use('/whiteboard', whiteboardRouter);
apiRouter.use('/board', whiteboardRouter);
apiRouter.use('/chat', secretChatRouter);

app.use('/api/v1', apiRouter);
app.use('/api', apiRouter);

app.get('/l/:slug', (req: Request, res: Response) => {
  res.redirect(
    302,
    `/api/v1/link/${encodeURIComponent(String(req.params.slug || ''))}`
  );
});

app.get('/s/:slug', (req: Request, res: Response) => {
  res.redirect(
    302,
    `/api/v1/link/${encodeURIComponent(String(req.params.slug || ''))}`
  );
});

const sweepInterval = setInterval(() => {
  const purged = store.sweep();
  createActionLimiter.sweep();
  readActionLimiter.sweep();
  if (purged > 0) {
    logger.info({ event: 'store_sweep', purged });
  }
}, 60_000);
sweepInterval.unref();

export const injectNonceIntoHtml = (html: string, nonce: string): string => {
  return html
    .replace(/<script\b(?![^>]*\bnonce=)/gi, `<script nonce="${nonce}"`)
    .replace(/<style\b(?![^>]*\bnonce=)/gi, `<style nonce="${nonce}"`);
};

const resolveHtmlTarget = (buildPath: string, reqPath: string): string => {
  const cleanRel = reqPath.replace(/^\/+|\/+$/g, '');
  if (cleanRel && !cleanRel.includes('..')) {
    const directHtml = path.join(buildPath, `${cleanRel}.html`);
    if (fs.existsSync(directHtml) && fs.statSync(directHtml).isFile()) {
      return directHtml;
    }
    const nestedIndex = path.join(buildPath, cleanRel, 'index.html');
    if (fs.existsSync(nestedIndex) && fs.statSync(nestedIndex).isFile()) {
      return nestedIndex;
    }
  }
  const rootIndex = path.join(buildPath, 'index.html');
  if (fs.existsSync(rootIndex)) {
    return rootIndex;
  }
  return path.join(buildPath, '404.html');
};

const isTestRuntime =
  env.NODE_ENV === 'test' ||
  Boolean(process.env.NODE_TEST_CONTEXT) ||
  process.argv.some((arg) => arg.includes('.test.'));

async function bootstrap(): Promise<void> {
  if (!isTestRuntime) {
    const buildPath = path.resolve(__dirname, '../../web/build');
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path.endsWith('.html')) {
        const htmlFile = resolveHtmlTarget(
          buildPath,
          req.path.replace(/\.html$/, '')
        );
        if (fs.existsSync(htmlFile)) {
          const rawHtml = fs.readFileSync(htmlFile, 'utf8');
          const nonce = String(res.locals.cspNonce || '');
          res
            .status(200)
            .set({ 'Content-Type': 'text/html; charset=utf-8' })
            .end(injectNonceIntoHtml(rawHtml, nonce));
          return;
        }
      }
      next();
    });
    app.use(express.static(buildPath, { index: false }));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      if (req.originalUrl.startsWith('/api')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      const target = resolveHtmlTarget(buildPath, req.path);
      if (fs.existsSync(target)) {
        const rawHtml = fs.readFileSync(target, 'utf8');
        const nonce = String(res.locals.cspNonce || '');
        res
          .status(200)
          .set({ 'Content-Type': 'text/html; charset=utf-8' })
          .end(injectNonceIntoHtml(rawHtml, nonce));
      } else {
        res.status(404).send('web/build not found');
      }
    });
  }

  app.use((_err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  if (!isTestRuntime) {
    server.listen(env.PORT, '0.0.0.0', () => {
      logger.info({ event: 'server_ready', port: env.PORT });
    });
  }
}

bootstrap();
