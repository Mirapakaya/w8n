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
import { turnstileMiddleware } from './middleware/turnstile.js';
import { store, blobStore } from './store/memoryStore.js';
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

// 1. Single authoritative security middleware (per-request CSP nonce, HSTS, COOP, CORP, Permissions-Policy)
// Same-origin only: cors() is intentionally removed.
app.use(securityMiddleware);

// CPU-saving compression filter for 5-10% OCI Free-Tier Ampere A1 budget:
// Skip server-side zlib on AES-256-GCM ciphertext & media blobs because plaintext is already
// Gzip-compressed in the browser BEFORE encryption (ciphertext is high-entropy & incompressible).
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

// 2. Default 100kb body limit
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

// 3. Privacy-first Pino request logger (method, route pattern, status, durationMs only)
app.use(requestLogger);

// 4. Same-origin Socket.IO with 5-10% OCI Free-Tier CPU/RAM governor:
// - 256KB max payload
// - Max 16 concurrent participants per room
// - Max 25 events per 5-second window per socket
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
      color: String(stroke.color || '#FF3D5A').slice(0, 16),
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

// 5. Health, OCI 5-10% Free-Tier Budget & Security Endpoints
const healthHandler = (_req: Request, res: Response): void => {
  const mem = process.memoryUsage();
  res.json({
    status: 'ok',
    service: 'w8n',
    version: '2.0.0',
    storage: 'sqlite-wal+filesystem-blobs',
    ociBudgetTarget:
      '5-10% Always Free Ampere A1 (0.4 OCPU / 1.5GB RAM / 10GB Disk)',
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
    turnstileEnabled: env.TURNSTILE_ENABLED,
    turnstileSiteKey: env.TURNSTILE_ENABLED ? env.TURNSTILE_SITE_KEY : '',
    maxUploadBytes: env.MAX_UPLOAD_BYTES,
    maxStorageBytes: env.MAX_STORAGE_BYTES,
    defaultExpiryHours: env.DEFAULT_EXPIRY_HOURS,
    clientPreE2eeCompression: 'gzip-w8nz-envelope',
  });
};

app.get('/api/v1/config', configHandler);
app.get('/api/config', configHandler);

app.get('/.well-known/security.txt', (_req: Request, res: Response) => {
  res.type('text/plain').send(
    [
      'Contact: https://w8n.pw/contact',
      'Preferred-Languages: en',
      'Canonical: https://w8n.pw/.well-known/security.txt',
      'Policy: https://w8n.pw/security',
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
        url: 'https://w8n.pw/contact',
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
      '/api/v1/ghost/create': {
        post: { summary: 'Store client-encrypted Ghost Note ciphertext and IV' },
      },
      '/api/v1/ghost/peek/{code}': {
        get: { summary: 'Inspect Ghost Note read count and expiry without burning' },
      },
      '/api/v1/ghost/read/{code}': {
        post: { summary: 'Retrieve Ghost Note ciphertext and increment/burn read counter' },
      },
      '/api/v1/share/upload': {
        post: { summary: 'Upload Warp Share file blob with SHA-256 digest' },
      },
      '/api/v1/share/info/{code}': {
        get: { summary: 'Inspect Warp Share file metadata by 6-digit pickup code' },
      },
      '/api/v1/share/download/{code}': {
        get: { summary: 'Download Warp Share file stream' },
      },
      '/api/v1/drop': {
        post: { summary: 'Create Text Drop snippet (client-encrypted or plaintext)' },
      },
      '/api/v1/drop/{code}': {
        get: { summary: 'Retrieve Text Drop snippet' },
      },
      '/api/v1/link': {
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

// 6. API Router with Zero-IP-Persistence HMAC Rate Limiting & Optional Turnstile Gate
const apiRouter = express.Router();

apiRouter.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'POST' || req.method === 'DELETE' || req.method === 'PUT') {
    createActionLimiter.middleware()(req, res, next);
    return;
  }
  readActionLimiter.middleware()(req, res, next);
});

apiRouter.use(turnstileMiddleware);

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

// Short link canonical redirect routes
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

// 7. Periodic 60-second SQLite WAL + Filesystem Blob Store + Ephemeral RateBucket Sweeper
const sweepInterval = setInterval(() => {
  const purged = store.sweep();
  createActionLimiter.sweep();
  readActionLimiter.sweep();
  if (purged > 0) {
    logger.info({ event: 'store_sweep', purged });
  }
}, 60_000);
sweepInterval.unref();

const injectNonceIntoHtml = (html: string, nonce: string): string => {
  return html.replace(/<script\b(?![^>]*\bnonce=)/gi, `<script nonce="${nonce}"`);
};

// 8. Frontend Serving (Production Static vs Vite Dev Middleware)
const isProd = env.NODE_ENV === 'production';

async function bootstrap(): Promise<void> {
  if (isProd) {
    const distPath = path.resolve(__dirname, '../../dist');
    app.use(express.static(distPath, { index: false }));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      const rawHtml = fs.readFileSync(indexFile, 'utf8');
      const nonce = String(res.locals.cspNonce || '');
      res
        .status(200)
        .set({ 'Content-Type': 'text/html; charset=utf-8' })
        .end(injectNonceIntoHtml(rawHtml, nonce));
    });
  } else if (env.NODE_ENV !== 'test') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      configFile: path.resolve(__dirname, '../vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req: Request, res: Response, next: NextFunction) => {
      if (req.originalUrl.startsWith('/api')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, '../index.html');
        const template = fs.readFileSync(indexPath, 'utf8');
        const transformed = await vite.transformIndexHtml(
          req.originalUrl,
          template
        );
        const nonce = String(res.locals.cspNonce || '');
        res
          .status(200)
          .set({ 'Content-Type': 'text/html; charset=utf-8' })
          .end(injectNonceIntoHtml(transformed, nonce));
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  }

  app.use((_err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal Server Error' });
    }
  });

  if (env.NODE_ENV !== 'test') {
    server.listen(env.PORT, '0.0.0.0', () => {
      logger.info({ event: 'server_ready', port: env.PORT });
    });
  }
}

bootstrap();
