import express from 'express';
import { tgIndex } from '../core/tgIndex.js';

const router = express.Router();

// Try multiple mail providers with fallback
async function createMailTmAccount() {
  // Get available domain
  const domainRes = await fetch('https://api.mail.tm/domains', { signal: AbortSignal.timeout(8000) });
  if (!domainRes.ok) throw new Error('mail.tm domains unavailable');
  const domainData = await domainRes.json();
  const members = domainData['hydra:member'];
  if (!members?.length) throw new Error('No mail.tm domains');

  const domain = members[0].domain;
  const user = 'user' + Math.random().toString(36).slice(-8);
  const pass = Math.random().toString(36).slice(-12) + Math.random().toString(36).slice(-6);
  const address = `${user}@${domain}`;

  const accRes = await fetch('https://api.mail.tm/accounts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, password: pass }),
    signal: AbortSignal.timeout(8000),
  });
  if (!accRes.ok) {
    const e = await accRes.json().catch(() => ({}));
    throw new Error(e['hydra:description'] || 'Account creation failed');
  }

  const tokenRes = await fetch('https://api.mail.tm/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, password: pass }),
    signal: AbortSignal.timeout(8000),
  });
  if (!tokenRes.ok) throw new Error('Token fetch failed');
  const { token } = await tokenRes.json();

  return { address, token };
}

// POST /api/burner-mail/create
router.post('/create', async (req, res) => {
  try {
    const { address, token } = await createMailTmAccount();
    const sessionRef = Math.random().toString(36).substring(2, 12);
    const expiresAt  = Date.now() + 96 * 60 * 60 * 1000;

    await tgIndex.add('burner_mail', sessionRef, { address, token, sessionRef, expiresAt });
    res.json({ email: address, sessionRef });
  } catch (e) {
    console.error('[BurnerMail] Create error:', e.message);
    res.status(500).json({ error: 'Could not create inbox. Try again in a moment.' });
  }
});

// GET /api/burner-mail/:sessionRef/inbox
router.get('/:sessionRef/inbox', async (req, res) => {
  try {
    const data = await tgIndex.get(req.params.sessionRef);
    if (!data) return res.status(404).json({ error: 'Session expired or not found' });

    const r = await fetch('https://api.mail.tm/messages', {
      headers: { Authorization: `Bearer ${data.token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return res.json([]);

    const inbox = await r.json();
    const msgs = (inbox['hydra:member'] || []).map(m => ({
      id:              m.id,
      from:            m.from?.address || '',
      fromName:        m.from?.name    || (m.from?.address || '').split('@')[0],
      subject:         m.subject       || '(No Subject)',
      body:            m.intro         || '',
      timestamp:       new Date(m.createdAt).getTime(),
      read:            m.seen,
      hasAttachments:  m.hasAttachments,
    }));
    res.json(msgs);
  } catch (e) {
    console.error('[BurnerMail] Inbox error:', e.message);
    res.json([]);
  }
});

// GET /api/burner-mail/:sessionRef/message/:id
router.get('/:sessionRef/message/:id', async (req, res) => {
  try {
    const data = await tgIndex.get(req.params.sessionRef);
    if (!data) return res.status(404).json({ error: 'Session not found' });

    const r = await fetch(`https://api.mail.tm/messages/${req.params.id}`, {
      headers: { Authorization: `Bearer ${data.token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error('Message fetch failed');
    res.json(await r.json());
  } catch (e) {
    console.error('[BurnerMail] Message error:', e.message);
    res.status(500).json({ error: 'Failed to load message' });
  }
});

export default router;
