import express, { type Request, type Response } from 'express';
import xss from 'xss';
import crypto from 'node:crypto';
import { store } from '../store/sqliteStore.js';
import { randomId, randomCode } from '../utils/http.js';

const router = express.Router();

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
    subject: 'burner mail active — inbound notice',
    intro: 'standard internet email (smtp) arrives unencrypted on the mail relay.',
    text: 'welcome to w8n burner mail.\n\nstandard internet email (smtp) arrives unencrypted. use burner mail for low-trust verification codes and one-time signups — use ghost notes for confidential secrets.\n\nclick "test code" above to simulate an incoming verification code.',
    createdAt: new Date(now).toISOString(),
  };

  store.put<MailboxSession>(
    'burner_mail',
    sessionRef,
    {
      sessionRef,
      address,
      mode: 'w8n-ephemeral-ingest',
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
    securityDisclosure:
      'standard smtp email arrives unencrypted on the server.',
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
    : `your verification code is ${otp}`;
  const customText = req.body?.text
    ? xss(String(req.body.text)).slice(0, 4000)
    : `your one-time verification code for ${session.address} is: ${otp}`;
  const customFrom = req.body?.from
    ? xss(String(req.body.from)).slice(0, 120)
    : 'verify@auth-relay.w8n.local';

  const newMsg: MailItem = {
    id: `msg-${randomCode(8)}`,
    from: { address: customFrom, name: 'verification relay' },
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
    res.status(404).json({ messages: [], error: 'Session not found' });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    securityDisclosure:
      'standard smtp email arrives unencrypted on the server.',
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
