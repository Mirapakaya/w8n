import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Server as SocketIOServer, type Socket } from 'socket.io';
import compression from 'compression';
import hpp from 'hpp';
import {
  W8N_ENVELOPE_VERSION,
  W8N_MODE_SYMMETRIC,
  XWING_CIPHERTEXT_BYTES,
  XWING_PUBLIC_KEY_BYTES,
  base64UrlToBytes,
  type GroupJoinAnnouncement,
  type GroupRatchetPacket,
  type GroupSenderKeyWelcome,
  type RatchetPayloadKind,
} from '@w8n/core';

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
import burnerMailRoutes, { smtpServer } from './routes/burner-mail.js';
import meetIceRoutes, { MAX_MEET_PEERS } from './routes/meet-ice.js';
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
export { smtpServer };

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(securityMiddleware);

// In production, Caddy handles zstd/gzip compression (and static assets are precompressed).
// Avoid double compression on a small CPU budget (Defect V8).
if (env.NODE_ENV !== 'production') {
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
}
app.use(hpp());

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

app.use(requestLogger);

const MAX_ROOM_PARTICIPANTS = 16;
const MAX_SOCKET_PAYLOAD_BYTES = 64 * 1024; // 64 KiB cap
const SOCKET_WINDOW_MS = 5000;
const SOCKET_MAX_EVENTS = 60;

const io = new SocketIOServer(server, {
  maxHttpBufferSize: MAX_SOCKET_PAYLOAD_BYTES,
  cors: {
    origin: false,
  },
});

const sanitizeRoomId = (room: unknown): string | null => {
  if (!room || typeof room !== 'string') return null;
  const cleaned = room.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned.length >= 2 ? cleaned : null;
};

const sanitizeMemberId = (raw: unknown): string | null => {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  return cleaned.length >= 2 ? cleaned : null;
};

const isRoomMember = (socket: Socket, room: unknown): string | null => {
  const clean = sanitizeRoomId(room);
  if (!clean) return null;
  return socket.rooms.has(clean) ? clean : null;
};

export function isValidGroupAnnouncement(raw: unknown): raw is GroupJoinAnnouncement {
  if (!raw || typeof raw !== 'object') return false;
  const ann = raw as Record<string, unknown>;
  if (ann.version !== 1) return false;
  if (!sanitizeMemberId(ann.memberId)) return false;
  if (typeof ann.epoch !== 'number' || !Number.isInteger(ann.epoch) || ann.epoch < 1) {
    return false;
  }
  if (typeof ann.xwingPublicKeyB64 !== 'string' || typeof ann.authMacB64 !== 'string') {
    return false;
  }
  try {
    const pub = base64UrlToBytes(ann.xwingPublicKeyB64);
    const mac = base64UrlToBytes(ann.authMacB64);
    return pub.byteLength === XWING_PUBLIC_KEY_BYTES && mac.byteLength === 32;
  } catch {
    return false;
  }
}

export function isValidGroupWelcome(raw: unknown): raw is GroupSenderKeyWelcome {
  if (!raw || typeof raw !== 'object') return false;
  const w = raw as Record<string, unknown>;
  if (w.version !== 1) return false;
  if (!sanitizeMemberId(w.fromMemberId) || !sanitizeMemberId(w.toMemberId)) return false;
  if (typeof w.epoch !== 'number' || !Number.isInteger(w.epoch) || w.epoch < 1) {
    return false;
  }
  if (
    typeof w.xwingCipherTextB64 !== 'string' ||
    typeof w.sealedSenderStateB64 !== 'string' ||
    typeof w.authMacB64 !== 'string'
  ) {
    return false;
  }
  try {
    const ct = base64UrlToBytes(w.xwingCipherTextB64);
    const sealed = base64UrlToBytes(w.sealedSenderStateB64);
    const mac = base64UrlToBytes(w.authMacB64);
    return (
      ct.byteLength === XWING_CIPHERTEXT_BYTES &&
      sealed.byteLength >= 2 + 24 + 16 &&
      sealed[0] === W8N_ENVELOPE_VERSION &&
      sealed[1] === W8N_MODE_SYMMETRIC &&
      mac.byteLength === 32
    );
  } catch {
    return false;
  }
}

export function isValidRatchetPacket(
  raw: unknown,
  expectedKind: RatchetPayloadKind
): raw is GroupRatchetPacket {
  if (!raw || typeof raw !== 'object') return false;
  const pkt = raw as Record<string, unknown>;
  if (pkt.version !== 1 || pkt.kind !== expectedKind) return false;
  if (!sanitizeMemberId(pkt.senderId)) return false;
  if (typeof pkt.epoch !== 'number' || !Number.isInteger(pkt.epoch) || pkt.epoch < 1) {
    return false;
  }
  if (typeof pkt.step !== 'number' || !Number.isInteger(pkt.step) || pkt.step < 0) {
    return false;
  }
  if (
    typeof pkt.envelopeB64 !== 'string' ||
    pkt.envelopeB64.length < 36 ||
    pkt.envelopeB64.length > MAX_SOCKET_PAYLOAD_BYTES
  ) {
    return false;
  }
  try {
    const envBytes = base64UrlToBytes(pkt.envelopeB64);
    return (
      envBytes.byteLength >= 2 + 24 + 16 &&
      envBytes.byteLength <= MAX_SOCKET_PAYLOAD_BYTES &&
      envBytes[0] === W8N_ENVELOPE_VERSION &&
      envBytes[1] === W8N_MODE_SYMMETRIC
    );
  } catch {
    return false;
  }
}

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

  socket.on('join-room', (rawInput: unknown) => {
    if (!allowSocketEvent()) return;
    let rawRoom: unknown = rawInput;
    let memberId: string | null = null;
    if (rawInput && typeof rawInput === 'object') {
      const obj = rawInput as Record<string, unknown>;
      rawRoom = obj.room;
      memberId = sanitizeMemberId(obj.memberId);
    }
    const room = sanitizeRoomId(rawRoom);
    if (!room) return;
    const maxParticipants = room.startsWith('meet_')
      ? MAX_MEET_PEERS
      : MAX_ROOM_PARTICIPANTS;
    const currentRoom = io.sockets.adapter.rooms.get(room);
    if (
      currentRoom &&
      !currentRoom.has(socket.id) &&
      currentRoom.size >= maxParticipants
    ) {
      socket.emit('room-full', { room, maxParticipants });
      return;
    }
    if (memberId) {
      socket.data.memberId = memberId;
    }

    const existingPeers: { id: string; memberId: string | null }[] = [];
    if (currentRoom) {
      for (const peerSocketId of currentRoom) {
        if (peerSocketId !== socket.id) {
          const peerSock = io.sockets.sockets.get(peerSocketId);
          existingPeers.push({
            id: peerSocketId,
            memberId: peerSock?.data?.memberId || null,
          });
        }
      }
    }

    socket.join(room);
    socket.emit('room-peers', {
      room,
      peers: existingPeers,
    });
    socket.to(room).emit('user-joined', {
      id: socket.id,
      memberId: socket.data.memberId || null,
    });
  });

  socket.on('group-announce', (payload: Record<string, unknown>) => {
    if (!allowSocketEvent()) return;
    const room = isRoomMember(socket, payload?.room);
    if (!room) return;
    if (!isValidGroupAnnouncement(payload?.announcement)) {
      socket.emit('relay-rejected', {
        event: 'group-announce',
        reason: 'invalid_xwing_announcement',
      });
      return;
    }
    socket.data.memberId = payload.announcement.memberId;
    const relayPayload = {
      room,
      fromSocketId: socket.id,
      announcement: payload.announcement,
      replyRequested: payload.replyRequested !== false,
    };
    const targetSocketId =
      typeof payload.toSocketId === 'string' ? payload.toSocketId : '';
    if (targetSocketId && io.sockets.adapter.rooms.get(room)?.has(targetSocketId)) {
      io.to(targetSocketId).emit('group-announce', relayPayload);
    } else {
      socket.to(room).emit('group-announce', relayPayload);
    }
  });

  socket.on('group-welcome', (payload: Record<string, unknown>) => {
    if (!allowSocketEvent()) return;
    const room = isRoomMember(socket, payload?.room);
    if (!room) return;
    if (!isValidGroupWelcome(payload?.welcome)) {
      socket.emit('relay-rejected', {
        event: 'group-welcome',
        reason: 'invalid_xwing_welcome',
      });
      return;
    }
    const relayPayload = {
      room,
      fromSocketId: socket.id,
      welcome: payload.welcome,
    };
    const targetSocketId =
      typeof payload.toSocketId === 'string' ? payload.toSocketId : '';
    if (targetSocketId && io.sockets.adapter.rooms.get(room)?.has(targetSocketId)) {
      io.to(targetSocketId).emit('group-welcome', relayPayload);
    } else {
      socket.to(room).emit('group-welcome', relayPayload);
    }
  });

  socket.on('chat-msg', (payload: Record<string, unknown>) => {
    if (!allowSocketEvent()) return;
    if (
      hasZeroKnowledgeViolation(payload) ||
      'text' in (payload || {}) ||
      !isValidRatchetPacket(payload?.packet, 'chat')
    ) {
      socket.emit('relay-rejected', {
        event: 'chat-msg',
        reason: 'unencrypted_or_invalid_v1_ratchet_packet',
      });
      return;
    }
    const room = isRoomMember(socket, payload?.room);
    if (!room) return;
    socket.to(room).emit('chat-msg', {
      room,
      fromSocketId: socket.id,
      packet: payload.packet,
    });
  });

  socket.on('rtc-signal', (payload: Record<string, unknown>) => {
    if (!allowSocketEvent()) return;
    if (
      hasZeroKnowledgeViolation(payload) ||
      'signal' in (payload || {}) ||
      !isValidRatchetPacket(payload?.packet, 'meet')
    ) {
      socket.emit('relay-rejected', {
        event: 'rtc-signal',
        reason: 'unencrypted_or_invalid_v1_ratchet_packet',
      });
      return;
    }
    const room = isRoomMember(socket, payload?.room);
    if (!room) return;
    const relayPayload = {
      room,
      from: socket.id,
      fromMemberId: socket.data.memberId || null,
      packet: payload.packet,
    };
    const targetSocketId =
      typeof payload.toSocketId === 'string' ? payload.toSocketId : '';
    if (targetSocketId && io.sockets.adapter.rooms.get(room)?.has(targetSocketId)) {
      io.to(targetSocketId).emit('rtc-signal', relayPayload);
    } else {
      socket.to(room).emit('rtc-signal', relayPayload);
    }
  });

  socket.on('nuke-room', (rawRoom: unknown) => {
    if (!allowSocketEvent()) return;
    const room = isRoomMember(socket, rawRoom);
    if (!room) return;
    io.to(room).emit('room-nuked');
  });

  socket.on('wb-draw', (payload: Record<string, unknown>) => {
    if (!allowSocketEvent()) return;
    if (
      hasZeroKnowledgeViolation(payload) ||
      'x0' in (payload || {}) ||
      'y0' in (payload || {}) ||
      'color' in (payload || {}) ||
      !isValidRatchetPacket(payload?.packet, 'board')
    ) {
      socket.emit('relay-rejected', {
        event: 'wb-draw',
        reason: 'unencrypted_or_invalid_v1_ratchet_packet',
      });
      return;
    }
    const room = isRoomMember(socket, payload?.room);
    if (!room) return;
    socket.to(room).emit('wb-draw', {
      room,
      fromSocketId: socket.id,
      packet: payload.packet,
    });
  });

  socket.on('wb-clear', (payload: unknown) => {
    if (!allowSocketEvent()) return;
    if (
      !payload ||
      typeof payload !== 'object' ||
      hasZeroKnowledgeViolation(payload) ||
      !isValidRatchetPacket((payload as Record<string, unknown>).packet, 'board')
    ) {
      socket.emit('relay-rejected', {
        event: 'wb-clear',
        reason: 'unencrypted_or_invalid_v1_ratchet_packet',
      });
      return;
    }
    const record = payload as Record<string, unknown>;
    const room = isRoomMember(socket, record.room);
    if (!room) return;
    store.delete('whiteboard', room);
    socket.to(room).emit('wb-clear', {
      room,
      fromSocketId: socket.id,
      packet: record.packet,
    });
  });

  socket.on('disconnecting', () => {
    for (const room of socket.rooms) {
      if (room !== socket.id) {
        socket.to(room).emit('user-left', {
          id: socket.id,
          memberId: socket.data.memberId || null,
        });
      }
    }
  });
});

const healthHandler = (_req: Request, res: Response): void => {
  const mem = process.memoryUsage();
  res.json({
    status: 'ok',
    service: 'w8n',
    version: '2.0.0',
    storage: 'sqlite-wal+filesystem-blobs',
    smtpListening: smtpServer.listening,
    mailDomain: env.MAIL_DOMAIN,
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
    mailDomain: env.MAIL_DOMAIN,
    smtpListening: smtpServer.listening,
    clientCompression: 'gzip-w8nz-envelope',
  });
};

app.get('/api/v1/config', configHandler);
app.get('/api/config', configHandler);

app.get('/.well-known/security.txt', (_req: Request, res: Response) => {
  res.type('text/plain').send(
    [
      'Contact: mailto:security@w8n.pw',
      'Contact: mailto:contact@w8n.pw',
      'Contact: https://w8n.pw/about/contact',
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
        post: { summary: 'Store client-encrypted short link envelope (XChaCha20-Poly1305)' },
      },
      '/api/v1/link/resolve/{slug}': {
        post: { summary: 'Resolve encrypted short link envelope and increment/burn click counter' },
      },
      '/api/v1/mail/generate': {
        post: { summary: 'Register browser X-Wing public key and allocate @mail.w8n.pw inbox' },
      },
      '/api/v1/mail/{sessionRef}/inbox': {
        get: { summary: 'Fetch X-Wing sealed inbound email envelopes for browser decryption' },
      },
      '/api/v1/meet/ice': {
        post: {
          summary: 'Issue time-limited HMAC-SHA1 STUN/TURN credentials for self-hosted coturn',
        },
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
apiRouter.use('/meet', meetIceRoutes);
apiRouter.use('/voice', voiceRouter);
apiRouter.use('/screen', screenRouter);
apiRouter.use('/whiteboard', whiteboardRouter);
apiRouter.use('/board', whiteboardRouter);
apiRouter.use('/chat', secretChatRouter);

app.use('/api/v1', apiRouter);
app.use('/api', apiRouter);

const redirectShortSlugToClientUnlocker = (req: Request, res: Response): void => {
  const cleanSlug = String(req.params.slug || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-_]/g, '')
    .slice(0, 32);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.redirect(302, `/tools/links?slug=${encodeURIComponent(cleanSlug)}`);
};

app.get('/l/:slug', redirectShortSlugToClientUnlocker);
app.get('/s/:slug', redirectShortSlugToClientUnlocker);

const sweepInterval = setInterval(() => {
  const purged = store.sweep();
  createActionLimiter.sweep();
  readActionLimiter.sweep();
  if (purged > 0) {
    logger.info({ event: 'store_sweep', purged });
  }
}, 60_000);
sweepInterval.unref();

const NONCE_PLACEHOLDER = '__W8N_CSP_NONCE_SLOT__';

/**
 * Splits an HTML document once at startup into string segments around `<script>` / `<style>`
 * tags so per-request CSP nonces are injected via fast `segments.join(nonce)` with zero
 * `fs.readFileSync` calls or regex evaluation on the hot request path (Defect V7).
 */
export const compileHtmlNonceTemplate = (html: string): string[] => {
  const tokenized = html
    .replace(/%w8n\.nonce%/g, NONCE_PLACEHOLDER)
    .replace(/<script\b(?![^>]*\bnonce=)/gi, `<script nonce="${NONCE_PLACEHOLDER}"`)
    .replace(/<style\b(?![^>]*\bnonce=)/gi, `<style nonce="${NONCE_PLACEHOLDER}"`);
  return tokenized.split(NONCE_PLACEHOLDER);
};

export const injectNonceIntoHtml = (html: string, nonce: string): string => {
  return compileHtmlNonceTemplate(html).join(nonce);
};

export class HtmlTemplateCache {
  private readonly templates = new Map<string, string[]>();
  private readonly routeToPath = new Map<string, string>();
  private readonly buildPath: string;

  constructor(buildPath: string) {
    this.buildPath = buildPath;
    this.preloadDirectory(buildPath);
  }

  private preloadDirectory(dir: string): void {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        this.preloadDirectory(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.html')) {
        const rawHtml = fs.readFileSync(fullPath, 'utf8');
        this.templates.set(fullPath, compileHtmlNonceTemplate(rawHtml));
      }
    }
  }

  public resolveTarget(reqPath: string): string | null {
    const cleanRel = reqPath.replace(/\.html$/, '').replace(/^\/+|\/+$/g, '');
    const cached = this.routeToPath.get(cleanRel);
    if (cached !== undefined) {
      return cached || null;
    }

    let resolved: string | null = null;
    if (cleanRel && !cleanRel.includes('..')) {
      const directHtml = path.join(this.buildPath, `${cleanRel}.html`);
      if (this.templates.has(directHtml)) {
        resolved = directHtml;
      } else {
        const nestedIndex = path.join(this.buildPath, cleanRel, 'index.html');
        if (this.templates.has(nestedIndex)) {
          resolved = nestedIndex;
        }
      }
    }

    if (!resolved) {
      const rootIndex = path.join(this.buildPath, 'index.html');
      const fallback404 = path.join(this.buildPath, '404.html');
      if (this.templates.has(rootIndex)) {
        resolved = rootIndex;
      } else if (this.templates.has(fallback404)) {
        resolved = fallback404;
      }
    }

    this.routeToPath.set(cleanRel, resolved || '');
    return resolved;
  }

  public render(reqPath: string, nonce: string): string | null {
    const target = this.resolveTarget(reqPath);
    if (!target) return null;
    const segments = this.templates.get(target);
    return segments ? segments.join(nonce) : null;
  }

  public size(): number {
    return this.templates.size;
  }
}

const isTestRuntime =
  env.NODE_ENV === 'test' ||
  Boolean(process.env.NODE_TEST_CONTEXT) ||
  process.argv.some((arg) => arg.includes('.test.'));

async function bootstrap(): Promise<void> {
  if (!isTestRuntime) {
    const candidateBuildPaths = [
      path.resolve(process.cwd(), 'web/build'),
      path.resolve(__dirname, '../../web/build'),
      path.resolve(__dirname, '../../../web/build'),
    ];
    const buildPath =
      candidateBuildPaths.find((p) => fs.existsSync(p)) || candidateBuildPaths[0];
    const htmlCache = new HtmlTemplateCache(buildPath);

    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path.endsWith('.html')) {
        const nonce = String(res.locals.cspNonce || '');
        const rendered = htmlCache.render(req.path, nonce);
        if (rendered !== null) {
          res
            .status(200)
            .set({ 'Content-Type': 'text/html; charset=utf-8' })
            .end(rendered);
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
      const nonce = String(res.locals.cspNonce || '');
      const rendered = htmlCache.render(req.path, nonce);
      if (rendered !== null) {
        res
          .status(200)
          .set({ 'Content-Type': 'text/html; charset=utf-8' })
          .end(rendered);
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

    if (env.SMTP_PORT > 0) {
      smtpServer.on('error', (err: NodeJS.ErrnoException) => {
        logger.warn({
          event: 'smtp_listen_skipped',
          port: env.SMTP_PORT,
          code: err.code || 'ERR',
        });
      });
      smtpServer.listen(env.SMTP_PORT, env.SMTP_HOST, () => {
        logger.info({
          event: 'smtp_ready',
          host: env.SMTP_HOST,
          port: env.SMTP_PORT,
          mailDomain: env.MAIL_DOMAIN,
        });
      });
    }
  }
}

bootstrap();
