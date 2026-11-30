import express from 'express';
import { TgBot } from '../core/tgBot.js';
import { CHANNELS } from '../config/telegram.js';

const router = express.Router();

// Extract file:line from a stack trace string
function parseWhere(stack) {
  if (!stack || typeof stack !== 'string') return 'Unknown';
  const lines = stack.split('\n');
  for (const line of lines) {
    // Match:  at Component (file.tsx:123:45)  OR  at file.tsx:123:45
    const m = line.match(/at\s+(?:\S+\s+\()?([^)]+?):(\d+):\d+\)?$/);
    if (m) {
      const filePath = m[1];
      const lineNo = m[2];
      // Skip internals
      if (filePath.includes('node_modules')) continue;
      if (filePath.includes('<anonymous>')) continue;
      if (filePath.includes('api.ts')) continue;
      if (filePath.includes('logger.ts')) continue;
      const filename = filePath.split('/').pop() || filePath;
      return `${filename}:${lineNo}`;
    }
  }
  // Fallback: first non-empty line
  return lines.find(l => l.trim()) || 'Unknown';
}

router.post('/', async (req, res) => {
  res.status(200).json({ ok: true }); // Respond immediately, log async

  try {
    const err = req.body || {};
    const ci = req.clientInfo || {};
    const clientIp = ci.ip || 'Unknown';
    const where = parseWhere(err.stack);

    // Build stack preview (first 4 relevant lines)
    const stackPreview = err.stack
      ? err.stack.split('\n')
          .filter(l => l.trim() && !l.includes('node_modules'))
          .slice(0, 4)
          .join('\n')
      : 'Not provided';

    const msg =
`🐞 ERROR — [${err.type || 'Client Error'}]

📍 Where: ${where}
💬 Message: ${err.message || 'Unknown error'}
📋 Stack:
${stackPreview}

🌐 URL: ${err.url || 'Unknown'}
🆔 Session: ${err.session_id || 'Unknown'}
📍 IP: ${clientIp} (${ci.country || 'Unknown'}, ${ci.city || 'Unknown'})
🌐 ISP: ${ci.isp || 'Unknown'}
⏱️ Time: ${new Date().toISOString()}
🔄 Last Action: ${err.last_action || 'Unknown'}
💻 Browser: ${ci.browser || 'Unknown'} ${ci.browserVersion || ''}
📱 Device: ${ci.deviceType || 'Unknown'} — ${ci.os || 'Unknown'} ${ci.osVersion || ''}
📊 Request Data: ${JSON.stringify(err.request_data || {}).slice(0, 300)}`;

    await TgBot.sendMessage(CHANNELS.DB6, msg);
  } catch (e) {
    console.error('[ErrorRoute] Failed to log error to TG:', e.message);
  }
});

export default router;
