import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Server as SocketIOServer, type Socket } from 'socket.io';
import compression from 'compression';
import hpp from 'hpp';

import { securityMiddleware } from './middleware/security.js';
import { logger, requestLogger } from './middleware/logger.js';
import { store } from './store/memoryStore.js';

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
app.use(compression());
app.use(hpp());

// 2. Default 100kb body limit
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

// 3. Privacy-first Pino request logger (method, route pattern, status, durationMs only)
app.use(requestLogger);

// 4. Same-origin Socket.IO with room membership enforcement and 256KB max payload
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
  socket.on('join-room', (rawRoom: unknown) => {
    const room = sanitizeRoomId(rawRoom);
    if (!room) return;
    socket.join(room);
    socket.to(room).emit('user-joined', { id: socket.id });
  });

  socket.on('chat-msg', (payload: Record<string, unknown>) => {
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
    const room = isRoomMember(socket, rawRoom);
    if (!room) return;
    io.to(room).emit('room-nuked');
  });

  socket.on('wb-draw', (stroke: Record<string, unknown>) => {
    const room = isRoomMember(socket, stroke?.room);
    if (!room) return;
    socket.to(room).emit('wb-draw', {
      x0: Number(stroke.x0) || 0,
      y0: Number(stroke.y0) || 0,
      x1: Number(stroke.x1) || 0,
      y1: Number(stroke.y1) || 0,
      color: String(stroke.color || '#F43F5E').slice(0, 16),
      size: Math.min(Math.max(Number(stroke.size) || 2, 1), 32),
    });
  });

  socket.on('wb-clear', (rawRoom: unknown) => {
    const room = isRoomMember(socket, rawRoom);
    if (!room) return;
    socket.to(room).emit('wb-clear');
  });
});

// 5. Health & Security Endpoints
const healthHandler = (_req: Request, res: Response): void => {
  res.json({
    status: 'ok',
    service: 'w8n',
    version: '2.0.0',
  });
};

app.get('/healthz', healthHandler);
app.get('/api/health', healthHandler);
app.get('/api/v1/health', healthHandler);

app.get('/.well-known/security.txt', (_req: Request, res: Response) => {
  res.type('text/plain').send(
    [
      'Contact: mailto:security@w8n.io',
      'Preferred-Languages: en',
      'Policy: https://w8n.io/security',
      'Expires: 2027-12-31T23:59:59.000Z',
    ].join('\n')
  );
});

// 6. API Router (Portfolio, SocialDownloader, and server converter are permanently cut)
const apiRouter = express.Router();
apiRouter.use('/ghost', ghostNoteRoutes);
apiRouter.use('/share', warpShareRoutes);
apiRouter.use('/warp', warpShareRoutes);
apiRouter.use('/drop', textDropRoutes);
apiRouter.use('/link', trimLinkRoutes);
apiRouter.use('/mail', burnerMailRoutes);
apiRouter.use('/burner-mail', burnerMailRoutes);
apiRouter.use('/voice', voiceRouter);
apiRouter.use('/screen', screenRouter);
apiRouter.use('/whiteboard', whiteboardRouter);
apiRouter.use('/chat', secretChatRouter);

app.use('/api/v1', apiRouter);
app.use('/api', apiRouter);

// Short link and Warp download canonical routes
app.get('/l/:slug', (req: Request, res: Response) => {
  res.redirect(302, `/api/v1/link/${encodeURIComponent(String(req.params.slug || ''))}`);
});

app.get('/s/:slug', (req: Request, res: Response) => {
  res.redirect(302, `/api/v1/link/${encodeURIComponent(String(req.params.slug || ''))}`);
});

// 7. Periodic 60-second memory store sweeper
const sweepInterval = setInterval(() => {
  const purged = store.sweep();
  if (purged > 0) {
    logger.info({ event: 'store_sweep', purged });
  }
}, 60_000);
sweepInterval.unref();

const injectNonceIntoHtml = (html: string, nonce: string): string => {
  return html.replace(/<script\b(?![^>]*\bnonce=)/gi, `<script nonce="${nonce}"`);
};

// 8. Frontend Serving (Production Static vs Vite Dev Middleware)
const isProd = process.env.NODE_ENV === 'production';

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
  } else if (process.env.NODE_ENV !== 'test') {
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

  if (process.env.NODE_ENV !== 'test') {
    const PORT = Number(process.env.PORT) || 3000;
    server.listen(PORT, '0.0.0.0', () => {
      logger.info({ event: 'server_ready', port: PORT });
    });
  }
}

bootstrap();
