import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import apiRoutes from './api/index.js';
import { globalErrorHandler, notFoundHandler } from './utils/errorCatcher.js';
import { getForensics } from './utils/forensics.js';
import { startReaper } from './services/reaper.js';
import { tgIndex } from './core/tgIndex.js';
import { tgScrubber } from './core/tgScrubber.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, { cors: { origin: '*' } });

  tgIndex.init().catch(e => console.error('[Boot] TgIndex init error:', e.message));
  startReaper();

  app.use(compression());
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(hpp());
  app.use(cors());
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));
  app.set('trust proxy', 1);

  // ── CDN subdomain guard — MUST be FIRST before anything else ──
  app.use((req, res, next) => {
    if (req.hostname === 'tus.kac.pw') {
      const p = req.path;
      const allowed =
        p.startsWith('/api/share/download') ||
        p.startsWith('/api/download') ||
        p.startsWith('/api/secret-chat/view') ||
        p.startsWith('/api/voice') ||
        p.startsWith('/api/screenrec') ||
        /^\/[a-z]{3}\/[A-Z0-9]+/.test(p);
      if (allowed) return next();
      return res.status(403).send('Access denied');
    }
    next();
  });

  // ── CDN path router: /ktf/ID, /kts/ID etc ──
  app.get('/:prefix([a-z]{3})/:id([A-Z0-9]+)', (req, res) => {
    const { prefix, id } = req.params;
    if (prefix === 'kts') return res.redirect(302, `/api/link/${id}`);
    return res.redirect(302, `/api/share/download/${id}`);
  });

  // ── Block source file exposure ──
  app.use((req, res, next) => {
    const p = req.path.toLowerCase();
    if (p.startsWith('/assets/')) return next();
    const blocked = ['.tsx', '.ts', '.jsx', '.env', 'vite.config', 'tsconfig', '.gitignore', 'package.json', '.git/'];
    if (!p.startsWith('/api/') && blocked.some(b => p.includes(b))) {
      return res.status(404).send('Not Found');
    }
    next();
  });

  app.use(tgScrubber);

  app.use(async (req, res, next) => {
    try { req.clientInfo = await getForensics(req); }
    catch (e) { req.clientInfo = { ip:'Unknown', country:'Unknown', city:'Unknown', isp:'Unknown', timezone:'Unknown', browser:'Unknown', browserVersion:'Unknown', os:'Unknown', osVersion:'Unknown', deviceType:'desktop', userAgent:'' }; }
    next();
  });

  app.use('/api/', rateLimit({ windowMs: 60_000, max: 120, standardHeaders: true, legacyHeaders: false }));
  app.use('/api/share/upload', rateLimit({ windowMs: 3_600_000, max: 30 }));
  app.use('/api/log',   rateLimit({ windowMs: 60_000, max: 60 }));
  app.use('/api/error', rateLimit({ windowMs: 60_000, max: 60 }));

  app.use('/api', apiRoutes);

  // Short link redirects
  app.get('/l/:slug', (req, res) => res.redirect(302, `/api/link/${req.params.slug}`));
  app.get('/s/:slug', (req, res) => res.redirect(302, `/api/link/${req.params.slug}`));

  app.get('/api/ping', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

  // ── Socket.IO ──
  io.on('connection', (socket) => {
    socket.on('join_room',       (roomId) => socket.join(roomId));
    socket.on('send_message',    (data)   => io.to(data.roomId).emit('receive_message', data));
    socket.on('typing',          (data)   => socket.to(data.roomId).emit('typing', data));
    socket.on('stop_typing',     (data)   => socket.to(data.roomId).emit('stop_typing', data));
    socket.on('seen_message',    (data)   => io.to(data.roomId).emit('seen_message', data));
    socket.on('delete_message',  (data)   => io.to(data.roomId).emit('delete_message', data));
    socket.on('react_message',   (data)   => io.to(data.roomId).emit('react_message', data));
    socket.on('user_joined',     (data)   => socket.to(data.roomId).emit('user_joined', data));
    socket.on('user_left',       (data)   => socket.to(data.roomId).emit('user_left', data));
    socket.on('whiteboard_update',(data)  => socket.to(data.roomId).emit('whiteboard_update', data));
    socket.on('whiteboard_clear', (data)  => socket.to(data.roomId).emit('whiteboard_clear', data));
    socket.on('cursor_move',     (data)   => socket.to(data.roomId).emit('cursor_move', data));
    socket.on('offer',           (data)   => socket.to(data.roomId).emit('offer', data));
    socket.on('answer',          (data)   => socket.to(data.roomId).emit('answer', data));
    socket.on('ice-candidate',   (data)   => socket.to(data.roomId).emit('ice-candidate', data));
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      configFile: path.join(__dirname, '../vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { maxAge: '1d' }));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  const PORT = process.env.PORT || 3000;
  httpServer.listen(PORT, '0.0.0.0', () => console.log(`[KAC] Server running on port ${PORT}`));
}

startServer().catch(console.error);
