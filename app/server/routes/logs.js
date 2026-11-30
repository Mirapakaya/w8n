import express from 'express';
import { TgBot } from '../core/tgBot.js';
import { CHANNELS } from '../config/telegram.js';

const router = express.Router();

router.post('/', async (req, res) => {
  res.status(200).json({ ok: true }); // Respond instantly, log async

  try {
    const d = req.body || {};
    const ci = req.clientInfo || {};

    const ip       = ci.ip             || 'Unknown';
    const country  = ci.country        || 'Unknown';
    const city     = ci.city           || 'Unknown';
    const isp      = ci.isp            || 'Unknown';
    const timezone = ci.timezone       || 'Unknown';
    const browser  = ci.browser        || d.browser  || 'Unknown';
    const bVer     = ci.browserVersion || 'Unknown';
    const os       = ci.os             || d.os        || 'Unknown';
    const osVer    = ci.osVersion      || 'Unknown';
    const devType  = ci.deviceType     || 'desktop';
    const ua       = ci.userAgent      || 'Unknown';

    const now   = Date.now();
    const start = d.session_start_ts || now;
    const spent = Math.floor((now - start) / 1000);
    const mins  = Math.floor(spent / 60);
    const secs  = spent % 60;

    const fmt = (ts) => {
      if (!ts) return 'Unknown';
      try {
        return new Date(ts).toLocaleString('en-IN', { timeZone: timezone !== 'Unknown' ? timezone : 'UTC' })
          + ` (${timezone !== 'Unknown' ? timezone : 'UTC'})`;
      } catch {
        return new Date(ts).toISOString();
      }
    };

    const battPct = d.battery_level != null ? `${Math.round(d.battery_level * 100)}%` : 'Unknown';
    const battChg = d.battery_charging === true ? '✅' : d.battery_charging === false ? '❌' : '?';

    const pages     = (d.pages_visited  || []).join(' → ') || 'init';
    const links     = (d.links_clicked  || []).join(', ')  || 'none';
    const apiCalls  = (d.api_calls      || []).join(', ')  || 'none';
    const errCount  = (d.errors_this_session || []).length;

    const canvasHash = d.canvas_fingerprint_hash || 'Unknown';
    const audioHash  = d.audio_fingerprint_hash  || 'Unknown';
    const fpId       = d.fingerprint_id          || canvasHash;

    const msg =
`🌐 KAC-[${(d.action || 'ACTIVITY').toUpperCase()}]

🆔 Session: ${d.session_id || 'Unknown'}
📍 IP: ${ip}
🌎 Country: ${country}
🏙️ City: ${city}
🌐 ISP: ${isp}
🕰️ Timezone: ${timezone}
⏳ Visit Time: ${fmt(now)}
🕒 Session Start: ${fmt(start)}
🕓 Session End: ${d.session_end_ts ? fmt(d.session_end_ts) : '(still active)'}
⌛ Time on Site: ${mins} min ${secs} sec

💻 Browser: ${browser}
🔢 Browser Version: ${bVer}
🧭 User Agent: ${ua.slice(0, 120)}
🍪 Cookie ID: ${d.cookie_id || 'Unknown'}
🗄️ LocalStorage: ${d.storage_keys_count ?? 0} keys
📦 SessionStorage: ${d.session_keys_count ?? 0} keys

📱 Device: ${devType}
⚙️ OS: ${os}
🔢 OS Version: ${osVer}
🖥️ Screen: ${d.screen?.w ?? 0}x${d.screen?.h ?? 0}
📏 Viewport: ${d.viewport?.w ?? 0}x${d.viewport?.h ?? 0}
🎨 Color Depth: ${d.color_depth ?? 'Unknown'}-bit
🔋 Battery: ${battPct} · Charging ${battChg}

👆 Clicks: ${d.click_count ?? 0}
📜 Scrolls: ${d.scroll_count ?? 0}
📄 Pages: ${pages}
🔗 Links Clicked: ${links}
📡 Referrer: ${d.referrer || ci.referrer || 'Direct'}
⚡ Load Speed: ${d.load_time_ms ?? 0}ms
🐞 Session Errors: ${errCount}
🔄 API Calls: ${apiCalls}

🧬 Fingerprint: ${fpId}
📇 ID: ${fpId}
🎨 Canvas Hash: ${canvasHash}
🖥️ GPU: ${d.webgl_renderer || 'Unknown'} (${d.webgl_vendor || 'Unknown'})
🔊 Audio: ${audioHash}
🧩 Fonts Detected: ${d.font_count ?? 0}`;

    await TgBot.sendMessage(CHANNELS.DB6, msg);
  } catch (e) {
    console.error('[LogRoute] Failed to send log to TG:', e.message);
  }
});

export default router;
