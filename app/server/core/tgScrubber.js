// Surgical scrubber — removes only actual Telegram API artifacts from responses.
// Does NOT touch general English words like "about", "robot", "channel" in user content.

const FORBIDDEN_KEYS = new Set([
  'telegram', 'bot_token', 'bottoken', 'chat_id', 'chatid',
  'message_id', 'messageid', 'file_id', 'fileid', 'file_path',
  'filepath', 'tgmsgid', 'tgfileid', 'channelidmap',
]);

const FORBIDDEN_VALUE_PATTERNS = [
  /api\.telegram\.org\/file\/bot[0-9]+:[A-Za-z0-9_-]+\//gi,
  /api\.telegram\.org\/bot[0-9]+:[A-Za-z0-9_-]+/gi,
  /t\.me\/[^\s"']+/gi,
  /[0-9]{8,10}:[A-Za-z0-9_-]{35}/g,  // Bot token pattern
];

function scrubValue(val) {
  if (typeof val !== 'string') return val;
  let out = val;
  for (const pat of FORBIDDEN_VALUE_PATTERNS) {
    out = out.replace(pat, '[redacted]');
  }
  return out;
}

function scrubObject(obj) {
  if (Array.isArray(obj)) return obj.map(scrubObject);
  if (obj && typeof obj === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(obj)) {
      // Drop only keys that are specifically Telegram internals
      if (FORBIDDEN_KEYS.has(k.toLowerCase())) continue;
      clean[k] = typeof v === 'object' && v !== null ? scrubObject(v) : scrubValue(v);
    }
    return clean;
  }
  return typeof obj === 'string' ? scrubValue(obj) : obj;
}

export function tgScrubber(req, res, next) {
  const originalJson = res.json.bind(res);
  res.json = function (body) {
    return originalJson(scrubObject(body));
  };
  next();
}
