import express from 'express';
import { tgIndex } from '../core/tgIndex.js';

const router = express.Router();

const isSafeUrl = (u) => {
  try {
    const p = new URL(u);
    return p.protocol === 'http:' || p.protocol === 'https:';
  } catch { return false; }
};

// Create short link
router.post('/create', async (req, res) => {
  try {
    const { url } = req.body;
    if (!isSafeUrl(url)) return res.status(400).json({ error: 'Invalid URL' });

    const slug = Math.random().toString(36).substring(2, 8).toUpperCase();
    const expiresAt = Date.now() + 96 * 60 * 60 * 1000;

    await tgIndex.add('trim_link', slug, { slug, original: url, clicks: 0, createdAt: Date.now(), expiresAt });
    const host = req.get('host');
    res.json({ shortUrl: `${req.protocol}://${host}/l/${slug}`, slug });
  } catch (e) {
    console.error('[TrimLink] Create error:', e);
    res.status(500).json({ error: 'Save failed' });
  }
});

// Redirect — called from /api/link/:slug via server/index.js
router.get('/:slug', async (req, res) => {
  try {
    const slug = req.params.slug.toUpperCase();
    const data = await tgIndex.get(slug);
    if (!data) return res.status(404).send('Link not found or expired');

    data.clicks = (data.clicks || 0) + 1;
    await tgIndex.add('trim_link', slug, data);
    res.redirect(302, data.original);
  } catch (e) {
    res.status(500).send('Redirect failed');
  }
});

// Stats
router.get('/:slug/stats', async (req, res) => {
  try {
    const data = await tgIndex.get(req.params.slug.toUpperCase());
    if (!data) return res.status(404).json({ error: 'Not found' });
    res.json({ url: data.original, clicks: data.clicks, createdAt: data.createdAt, expiresAt: data.expiresAt });
  } catch (e) {
    res.status(500).json({ error: 'Stats failed' });
  }
});

export default router;
