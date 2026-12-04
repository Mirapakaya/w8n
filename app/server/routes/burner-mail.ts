import express, { type Request, type Response } from 'express';
import {
  XWING_PUBLIC_KEY_BYTES,
  base64UrlToBytes,
  roundTimestampToMinute,
} from '@w8n/core';
import { env } from '../config/env.js';
import { store } from '../store/sqliteStore.js';
import { randomId, randomCode } from '../utils/http.js';
import {
  createInboundSmtpServer,
  type RecipientMailboxTarget,
  type SealedBurnerMailItem,
} from '../smtp/inboundSmtp.js';

const router = express.Router();

const MAX_MESSAGES_PER_INBOX = 25;
const MAX_INBOX_TTL_MS = 60 * 60 * 1000; // <= 1 hour max TTL per Section 4.2

export interface MailboxSession {
  sessionRef: string;
  handle: string;
  address: string;
  xwingPublicKeyB64: string;
  sealedMessages: SealedBurnerMailItem[];
  createdAt: number;
  expiresAt: number;
}

const extractSessionRef = (req: Request): string => {
  if (req.params.sessionRef) return String(req.params.sessionRef).trim();
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return '';
};

function isValidXWingPublicKeyB64(raw: unknown): raw is string {
  if (typeof raw !== 'string' || raw.length < 1500 || raw.length > 1800) {
    return false;
  }
  try {
    const bytes = base64UrlToBytes(raw);
    return bytes.byteLength === XWING_PUBLIC_KEY_BYTES;
  } catch {
    return false;
  }
}

export function resolveBurnerMailRecipient(
  rawAddress: string
): RecipientMailboxTarget | null {
  const cleaned = (rawAddress || '').trim().toLowerCase();
  if (!cleaned) return null;

  let handle = cleaned;
  const atIdx = cleaned.indexOf('@');
  if (atIdx !== -1) {
    const domainPart = cleaned.slice(atIdx + 1);
    const configuredDomain = env.MAIL_DOMAIN.toLowerCase();
    if (domainPart !== configuredDomain) {
      return null;
    }
    handle = cleaned.slice(0, atIdx);
  }

  const safeHandle = handle.replace(/[^a-z0-9_-]/g, '');
  if (!safeHandle) return null;

  const sessionRef = store.get<string>('burner_mail_handle', safeHandle);
  if (!sessionRef) return null;

  const session = store.get<MailboxSession>('burner_mail', sessionRef);
  if (!session) {
    store.delete('burner_mail_handle', safeHandle);
    return null;
  }

  return {
    sessionRef: session.sessionRef,
    address: session.address,
    handle: session.handle,
    xwingPublicKeyB64: session.xwingPublicKeyB64,
  };
}

export function deliverSealedBurnerMail(
  sessionRef: string,
  item: SealedBurnerMailItem
): boolean {
  const session = store.get<MailboxSession>('burner_mail', sessionRef);
  if (!session) return false;

  session.sealedMessages.unshift(item);
  if (session.sealedMessages.length > MAX_MESSAGES_PER_INBOX) {
    session.sealedMessages.length = MAX_MESSAGES_PER_INBOX;
  }

  const remainingTtl = Math.max(1000, session.expiresAt - Date.now());
  store.put<MailboxSession>('burner_mail', sessionRef, session, remainingTtl);
  return true;
}

export const smtpServer = createInboundSmtpServer({
  mailDomain: env.MAIL_DOMAIN,
  maxMessageBytes: env.SMTP_MAX_BYTES,
  callbacks: {
    resolveRecipient: resolveBurnerMailRecipient,
    deliverSealedMessage: deliverSealedBurnerMail,
  },
});

const handleGenerate = (req: Request, res: Response): void => {
  const { publicKeyB64, ttlMinutes } = req.body || {};

  if (!isValidXWingPublicKeyB64(publicKeyB64)) {
    res.status(400).json({
      error: `Valid ${XWING_PUBLIC_KEY_BYTES}-byte X-Wing publicKeyB64 is required to allocate an inbox.`,
    });
    return;
  }

  const handle = `w8n_${randomCode(8).toLowerCase()}`;
  const address = `${handle}@${env.MAIL_DOMAIN}`;
  const sessionRef = randomId(16);
  const now = Date.now();
  const requestedMinutes = Number(ttlMinutes) || 60;
  const clampedMinutes = Math.min(60, Math.max(5, requestedMinutes));
  const ttlMs = Math.min(MAX_INBOX_TTL_MS, clampedMinutes * 60 * 1000);
  const createdAt = roundTimestampToMinute(now);
  const expiresAt = roundTimestampToMinute(now + ttlMs);

  const session: MailboxSession = {
    sessionRef,
    handle,
    address,
    xwingPublicKeyB64: publicKeyB64,
    sealedMessages: [],
    createdAt,
    expiresAt,
  };

  store.put<MailboxSession>('burner_mail', sessionRef, session, ttlMs);
  store.put<string>('burner_mail_handle', handle, sessionRef, ttlMs);

  res.setHeader('Cache-Control', 'no-store');
  res.status(201).json({
    address,
    email: address,
    handle,
    mailDomain: env.MAIL_DOMAIN,
    token: sessionRef,
    sessionRef,
    smtpListening: smtpServer.listening,
    maxMessages: MAX_MESSAGES_PER_INBOX,
    createdAt,
    expiresAt,
  });
};

router.post('/generate', express.json({ limit: '16kb' }), handleGenerate);
router.post('/create', express.json({ limit: '16kb' }), handleGenerate);

const handleInbox = (req: Request, res: Response): void => {
  const sessionRef = extractSessionRef(req);
  const session = store.get<MailboxSession>('burner_mail', sessionRef);
  if (!session) {
    res.status(404).json({ sealedMessages: [], error: 'Inbox session expired or not found' });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    address: session.address,
    handle: session.handle,
    mailDomain: env.MAIL_DOMAIN,
    smtpListening: smtpServer.listening,
    createdAt: session.createdAt,
    expiresAt: session.expiresAt,
    sealedMessages: session.sealedMessages,
  });
};

router.get('/inbox', handleInbox);
router.get('/:sessionRef/inbox', handleInbox);

const handleDeleteInbox = (req: Request, res: Response): void => {
  const sessionRef = extractSessionRef(req);
  if (!sessionRef) {
    res.status(400).json({ error: 'Missing session reference' });
    return;
  }
  const session = store.get<MailboxSession>('burner_mail', sessionRef);
  if (session?.handle) {
    store.delete('burner_mail_handle', session.handle);
  }
  store.delete('burner_mail', sessionRef);
  res.setHeader('Cache-Control', 'no-store');
  res.json({ burned: true, sessionRef });
};

router.delete('/inbox', handleDeleteInbox);
router.delete('/:sessionRef', handleDeleteInbox);

export default router;
