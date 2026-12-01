import express, { type Request, type Response } from 'express';
import xss from 'xss';
import crypto from 'node:crypto';
import { store } from '../store/memoryStore.js';
import { randomId, randomCode } from '../utils/http.js';

const router = express.Router();

// 5-10% OCI Free-Tier inbox memory/SQLite cap: max 25 messages per disposable mailbox
const MAX_MESSAGES_PER_INBOX = 25;

interface MailItem {
  id: string;
  from: { address: string; name: string };
  subject: string;
  intro: string;
  text: string;
  createdAt: string;
}

interface MailboxSession {
  sessionRef: string;
  address: string;
  mode: string;
  e2ee: false;
  messages: MailItem[];
  createdAt: number;
  expiresAt: number;
}

const extractSessionRef = (req: Request): string => {
  if (req.params.sessionRef) return String(req.params.sessionRef);
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return '';
};

const handleGenerate = (_req: Request, res: Response): void => {
  const user = `w8n_${randomCode(6).toLowerCase()}`;
  const address = `${user}@mail.w8n.local`;
  const sessionRef = randomId(16);
  const now = Date.now();
  const ttlMs = 24 * 60 * 60 * 1000;
  const expiresAt = now + ttlMs;

  const welcomeMessage: MailItem = {
    id: `welcome-${randomCode(6)}`,
    from: { address: 'privacy@w8n.local', name: 'w8n Ephemeral Mail' },
    subject: 'Burner Mail Active — Plaintext Inbound Notice (Not E2EE)',
    intro:
      'Standard internet email (SMTP) arrives in plaintext and is not end-to-end encrypted.',
    text: 'Welcome to w8n Burner Mail.\n\nIMPORTANT DISCLOSURE: Standard internet email (SMTP) is NOT end-to-end encrypted. Use Burner Mail for low-trust verification codes and one-time signups—never for sensitive secrets (use Ghost Note for E2EE secrets).\n\nClick "Simulate OTP Email" above to test incoming verification code delivery.',
    createdAt: new Date(now).toISOString(),
  };

  store.put<MailboxSession>(
    'burner_mail',
    sessionRef,
    {
      sessionRef,
      address,
      mode: 'w8n-ephemeral-ingest',
      e2ee: false,
      messages: [welcomeMessage],
      createdAt: now,
      expiresAt,
    },
    ttlMs
  );

  res.status(201).json({
    address,
    email: address,
    token: sessionRef,
    sessionRef,
    mode: 'w8n-ephemeral-ingest',
    e2ee: false,
    securityDisclosure:
      'Not E2EE: Standard SMTP email arrives in plaintext on the server.',
    maxMessages: MAX_MESSAGES_PER_INBOX,
    expiresAt,
  });
};

router.post('/generate', handleGenerate);
router.post('/create', handleGenerate);

const handleSimulate = (req: Request, res: Response): void => {
  const sessionRef = extractSessionRef(req);
  const session = store.get<MailboxSession>('burner_mail', sessionRef);
  if (!session) {
    res.status(404).json({ error: 'Session expired or not found' });
    return;
  }

  const otpNumber = 100000 + (crypto.randomBytes(4).readUInt32BE(0) % 900000);
  const otp = String(otpNumber);
  const now = Date.now();

  const customSubject = req.body?.subject
    ? xss(String(req.body.subject)).slice(0, 180)
    : `Your verification code is ${otp}`;
  const customText = req.body?.text
    ? xss(String(req.body.text)).slice(0, 4000)
    : `Your one-time verification code for ${session.address} is: ${otp}`;
  const customFrom = req.body?.from
    ? xss(String(req.body.from)).slice(0, 120)
    : 'verify@auth-relay.w8n.local';

  const newMsg: MailItem = {
    id: `msg-${randomCode(8)}`,
    from: { address: customFrom, name: 'Verification Relay' },
    subject: customSubject,
    intro: customText.slice(0, 120),
    text: customText,
    createdAt: new Date(now).toISOString(),
  };

  session.messages.unshift(newMsg);
  if (session.messages.length > MAX_MESSAGES_PER_INBOX) {
    session.messages.length = MAX_MESSAGES_PER_INBOX;
  }

  const remainingTtl = Math.max(1000, session.expiresAt - now);
  store.put<MailboxSession>('burner_mail', sessionRef, session, remainingTtl);

  res.json({
    success: true,
    e2ee: false,
    message: newMsg,
  });
};

router.post('/simulate', express.json({ limit: '64kb' }), handleSimulate);
router.post(
  '/:sessionRef/simulate',
  express.json({ limit: '64kb' }),
  handleSimulate
);

const handleInbox = (req: Request, res: Response): void => {
  const sessionRef = extractSessionRef(req);
  const session = store.get<MailboxSession>('burner_mail', sessionRef);
  if (!session) {
    res.status(404).json({ messages: [], e2ee: false, error: 'Session not found' });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    e2ee: false,
    securityDisclosure:
      'Not E2EE: Standard SMTP email arrives in plaintext on the server.',
    messages: session.messages,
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
  store.delete('burner_mail', sessionRef);
  res.json({ burned: true, sessionRef });
};

router.delete('/inbox', handleDeleteInbox);
router.delete('/:sessionRef', handleDeleteInbox);

export default router;
