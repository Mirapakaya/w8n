import express from 'express';

const router = express.Router();

const COBALT_INSTANCES = [
  'https://cobalt.tools',
  'https://cobalt.imput.net',
  'https://cob.frz.be',
  'https://cobalt.api.timelessnesses.me',
  'https://cobalt.co',
];

async function tryCobalt(url, format) {
  const isAudio = format === 'audio' || format === 'wav' || format === 'flac';
  const body = { url, videoQuality: '720' };
  if (isAudio) body.downloadMode = 'audio';

  for (const instance of COBALT_INSTANCES) {
    try {
      const res = await fetch(`${instance}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (data.status === 'stream' || data.status === 'redirect') return data.url;
      if (data.status === 'tunnel') return data.url;
      if (data.status === 'picker' && data.picker?.length > 0) return data.picker[0].url;
    } catch { /* try next */ }
  }

  // Legacy fallback
  const legacyInstances = ['https://co.wuk.sh/api/json', 'https://cobalt.q0.is/api/json'];
  for (const endpoint of legacyInstances) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ url, vQuality: '720', isAudioOnly: isAudio }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (data.url) return data.url;
    } catch { /* try next */ }
  }
  return null;
}

// Main download route — handles both preview and download (frontend sends action field)
router.post('/', async (req, res) => {
  try {
    const { url, format, action } = req.body;
    if (!url) return res.status(400).json({ error: 'URL required' });

    // Validate URL
    try { new URL(url); } catch { return res.status(400).json({ error: 'Invalid URL' }); }

    // For preview, just return domain info quickly
    if (action === 'preview') {
      const parsed = new URL(url);
      const domain = parsed.hostname.replace('www.', '');
      return res.json({ url, domain, status: 'ready', isPreview: true });
    }

    const mediaUrl = await tryCobalt(url, format || 'video');

    if (!mediaUrl) {
      return res.status(502).json({ error: 'Could not extract media. The link may be private, expired, or unsupported.' });
    }

    // Stream directly to client — proxy hides original CDN URL
    const mediaRes = await fetch(mediaUrl, {
      signal: AbortSignal.timeout(60000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; KAC/1.0)' },
    });

    if (!mediaRes.ok) return res.status(502).json({ error: 'Media fetch failed' });

    const isAudio = format === 'audio' || format === 'wav' || format === 'flac';
    const ext = isAudio ? (format === 'wav' ? 'wav' : format === 'flac' ? 'flac' : 'mp3') : 'mp4';
    const contentType = mediaRes.headers.get('content-type') || (isAudio ? 'audio/mpeg' : 'video/mp4');
    const contentLength = mediaRes.headers.get('content-length');

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="download.${ext}"`);
    if (contentLength) res.setHeader('Content-Length', contentLength);
    res.setHeader('Cache-Control', 'no-store');

    if (mediaRes.body) {
      const { Readable } = await import('stream');
      Readable.fromWeb(mediaRes.body).pipe(res);
    } else {
      res.send(Buffer.from(await mediaRes.arrayBuffer()));
    }
  } catch (e) {
    console.error('[Social]', e.message);
    if (!res.headersSent) res.status(500).json({ error: 'Download failed. Try again.' });
  }
});

export default router;
