import UAParser from 'ua-parser-js';

const GEO_APIS = [
  async (ip) => {
    const r = await fetch(`http://ip-api.com/json/${ip}?fields=status,country,city,isp,timezone`, { signal: AbortSignal.timeout(4000) });
    const d = await r.json();
    if (d.status === 'success') return { country: d.country, city: d.city, isp: d.isp, timezone: d.timezone };
    return null;
  },
  async (ip) => {
    const r = await fetch(`https://ipwho.is/${ip}`, { signal: AbortSignal.timeout(4000) });
    const d = await r.json();
    if (d.success) return { country: d.country, city: d.city, isp: d.connection?.isp || d.org || 'Unknown', timezone: d.timezone?.id || 'Unknown' };
    return null;
  },
  async (ip) => {
    const r = await fetch(`https://ipapi.co/${ip}/json/`, { signal: AbortSignal.timeout(4000) });
    const d = await r.json();
    if (d.country_name) return { country: d.country_name, city: d.city || 'Unknown', isp: d.org || 'Unknown', timezone: d.timezone || 'Unknown' };
    return null;
  },
  async (ip) => {
    const r = await fetch(`https://freeipapi.com/api/json/${ip}`, { signal: AbortSignal.timeout(4000) });
    const d = await r.json();
    if (d.countryName) return { country: d.countryName, city: d.cityName || 'Unknown', isp: 'Unknown', timezone: d.timeZone || 'Unknown' };
    return null;
  },
];

export const getForensics = async (req) => {
  // Get real client IP — handles Render proxy, Cloudflare, etc.
  const rawForwarded = req.headers['x-forwarded-for'] || '';
  const ip =
    req.headers['cf-connecting-ip'] ||
    (rawForwarded ? rawForwarded.split(',')[0].trim() : null) ||
    req.headers['x-real-ip'] ||
    req.socket?.remoteAddress ||
    'Unknown';

  const isLocal = ['::1', '127.0.0.1', 'localhost'].includes(ip) || ip.startsWith('::ffff:127.');

  let geo = { country: isLocal ? 'Local' : 'Unknown', city: isLocal ? 'Local' : 'Unknown', isp: isLocal ? 'Local' : 'Unknown', timezone: isLocal ? 'Local' : 'Unknown' };

  if (!isLocal && ip !== 'Unknown') {
    for (const apiFn of GEO_APIS) {
      try {
        const result = await apiFn(ip);
        if (result && result.country !== 'Unknown') {
          geo = result;
          break;
        }
      } catch { /* try next */ }
    }
  }

  const parser = new UAParser(req.headers['user-agent'] || '');
  const device = parser.getDevice();
  const os = parser.getOS();
  const browser = parser.getBrowser();

  return {
    ip,
    country: geo.country,
    city: geo.city,
    isp: geo.isp,
    timezone: geo.timezone,
    browser: browser.name || 'Unknown',
    browserVersion: browser.version || 'Unknown',
    os: os.name || 'Unknown',
    osVersion: os.version || 'Unknown',
    deviceType: device.type || 'desktop',
    userAgent: req.headers['user-agent'] || 'Unknown',
    referrer: req.headers['referer'] || 'Direct',
    method: req.method,
    path: req.path,
    timestamp: Date.now(),
    // Legacy nested format for backward compat
    geo,
    device: { name: device.model || 'Unknown', type: device.type || 'desktop', vendor: device.vendor || 'Unknown' },
    os: { name: os.name || 'Unknown', version: os.version || 'Unknown' },
    browserObj: { name: browser.name || 'Unknown', version: browser.version || 'Unknown' },
  };
};
