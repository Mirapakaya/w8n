import express, { type Request, type Response } from 'express';
import { store } from '../store/sqliteStore.js';
import { randomCode, isSafeUrlSyntax } from '../utils/http.js';

const router = express.Router();

interface TrimLinkRecord {
  slug: string;
  original: string;
  clicks: number;
  createdAt: number;
  expiresAt: number;
}

const handleShorten = (req: Request, res: Response): void => {
  const { url, customSlug, ttlHours } = req.body || {};
  if (!isSafeUrlSyntax(url)) {
    res.status(400).json({
      error:
        'Invalid or restricted URL. Only public http:// and https:// destinations are allowed (no private, loopback, or metadata IPs).',
    });
    return;
  }

  const cleanedCustom = customSlug
    ? String(customSlug)
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9-_]/g, '')
        .slice(0, 32)
    : '';
  const slug = cleanedCustom.length >= 2 ? cleanedCustom : randomCode(6);
  const safeHours = Math.min(96, Math.max(1, Number(ttlHours) || 96));
  const ttlMs = safeHours * 60 * 60 * 1000;
  const now = Date.now();
  const expiresAt = now + ttlMs;

  store.put<TrimLinkRecord>(
    'trim_link',
    slug,
    {
      slug,
      original: String(url),
      clicks: 0,
      createdAt: now,
      expiresAt,
    },
    ttlMs
  );

  const host = req.get('host') || 'localhost:3000';
  const proto = req.protocol || 'http';
  res.json({
    shortUrl: `${proto}://${host}/l/${slug}`,
    slug,
    targetUrl: String(url),
    original: String(url),
    clicks: 0,
    expiresAt,
  });
};

router.post('/shorten', express.json({ limit: '100kb' }), handleShorten);
router.post('/create', express.json({ limit: '100kb' }), handleShorten);

const handleStats = (req: Request, res: Response): void => {
  const slug = String(req.params.slug || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-_]/g, '');
  const data = store.get<TrimLinkRecord>('trim_link', slug);
  if (!data) {
    res.status(404).json({ error: 'Not found' });
    return;
  }

  res.json({
    slug: data.slug,
    url: data.original,
    targetUrl: data.original,
    clicks: data.clicks,
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
  });
};

router.get('/stats/:slug', handleStats);
router.get('/:slug/stats', handleStats);

router.get('/:slug', (req: Request, res: Response) => {
  const slug = String(req.params.slug || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-_]/g, '');
  const data = store.get<TrimLinkRecord>('trim_link', slug);
  if (!data) {
    res.status(404).send('Link not found or expired (96h TTL)');
    return;
  }

  if (!isSafeUrlSyntax(data.original)) {
    res.status(400).send('Destination blocked by security policy');
    return;
  }

  data.clicks += 1;
  const remainingTtl = Math.max(1000, data.expiresAt - Date.now());
  store.put<TrimLinkRecord>('trim_link', slug, data, remainingTtl);

  res.setHeader('Referrer-Policy', 'no-referrer');
  res.redirect(302, data.original);
});

export default router;
