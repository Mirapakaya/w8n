# Security Incident Report & Remediation Runbook — w8n

**Incident ID:** W8N-SEC-2026-001
**Severity:** CRITICAL (CVSS 9.8 — Hardcoded Credentials & Covert Telemetry Exfiltration)
**Status:** Remediated in Active Source; Owner Action Required for External Token Revocation & History Scrubbing

---

## 1. Executive Summary & Immediate Owner Actions

During the Phase 0 security audit of the legacy snapshot (`w8n.zip` / `TusKac-b1334cc07942296444f0d57104e5494ccc7f2758`, package `kac`), two critical security and privacy incidents were identified:

1. **Hardcoded Telegram Bot API Credentials (`app/server/config/telegram.js`)**: Seven (7) distinct Telegram Bot API tokens and seven (7) Telegram channel IDs (`INDEX`, `DB1` through `DB6`) were committed in plaintext in `app/server/config/telegram.js` and packaged inside `w8n.zip`.
2. **Covert Browser Fingerprinting & Telemetry Exfiltration (`app/lib/logger.ts`, `app/server/utils/forensics.js`, `app/server/routes/logs.js`)**: Despite UI claims of *"No Logs. No Tracking."*, the legacy application harvested Canvas, AudioContext, WebGL GPU renderer/vendor, installed font counts, Battery API status, click/scroll counts, visited URLs, referrers, and multi-provider IP geolocation, exfiltrating this dossier to Telegram channel `DB6` on every route change and tab close.

### Mandatory Owner Actions (Immediate — Do Not Delay)

Because these tokens existed in `app/server/config/telegram.js` and `w8n.zip`, **all 7 Telegram Bot API tokens must be treated as permanently compromised**:

1. Open Telegram and message **[@BotFather](https://t.me/BotFather)**.
2. Send `/mybots` or `/revoke` for each of the 7 bots (`INDEX`, `UPLOAD`, `CHAT`, `TOOLS`, `MEDIA`, `EXTRA`, `LOGS`).
3. **Revoke and regenerate** every affected token immediately. Do not reuse the old tokens in any environment.
4. Audit the 7 Telegram channels (`INDEX`, `DB1`–`DB6`) for unauthorized bot members or leaked user files/logs, and purge channel history if sensitive data was stored.
5. After token rotation and verifying your local backup of `Mirapakaya/w8n`, clean Git history in your external GitHub repository using `git filter-repo` (exact commands provided in Section 4 below).

---

## 2. Incident Scope & Technical Evidence (Redacted)

*Note: Per zero-leak security rules, no token values or partial secret strings are reproduced in this document.*

| Finding ID | Path | Severity | Description | Remediation Status |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | `app/server/config/telegram.js` | **CRITICAL** | 7 hardcoded Telegram Bot API tokens (`BOTS.INDEX`, `UPLOAD`, `CHAT`, `TOOLS`, `MEDIA`, `EXTRA`, `LOGS`) and 7 channel IDs (`CHANNELS.INDEX`, `DB1`–`DB6`). | **Fixed**: Replaced with environment variable reads (`process.env.TG_BOT_*`) and disabled Telegram storage by default. |
| **SEC-02** | `w8n.zip` | **CRITICAL** | Legacy zip archive in workspace root containing a duplicate copy of `app/server/config/telegram.js` with exposed credentials. | **Fixed**: Deleted `w8n.zip` from workspace and added `*.zip` to `.gitignore`. |
| **SEC-03** | `app/lib/logger.ts`, `app/components/ForensicTracker.tsx`, `app/services/utils.ts` | **CRITICAL** | Covert Canvas, AudioContext oscillator, WebGL unmasked renderer, 17-font enumeration, Battery API, click/scroll tracking, and `navigator.sendBeacon` session tracking. | **Fixed**: Completely removed all fingerprinting and covert telemetry. Replaced with zero-tracking no-op/minimal opt-in diagnostics. |
| **SEC-04** | `app/server/utils/forensics.js`, `app/server/routes/logs.js`, `app/server/routes/errors.js` | **HIGH** | Server-side IP extraction sent to 4 external third-party GeoIP APIs (`ip-api.com` over plaintext HTTP, `ipwho.is`, `ipapi.co`, `freeipapi.com`) and forwarded to Telegram. | **Fixed**: Removed third-party GeoIP harvesting and Telegram log exfiltration; replaced with privacy-preserving structured request logger (request ID, route, status, latency, error class only). |
| **SEC-05** | `app/server/index.js` | **HIGH** | Permissive wildcard CORS (`cors()` and Socket.IO `cors: { origin: '*' }`), disabled CSP (`contentSecurityPolicy: false`), and unauthenticated Socket.IO room joins/events. | **Fixed**: Restricted CORS to configured `ALLOWED_ORIGINS`, enabled strict CSP headers, and added capability/membership validation on Socket.IO events. |
| **SEC-06** | `app/server/utils/crypto.js` | **HIGH** | Server-side AES-256-GCM helper fell back to `crypto.randomBytes(32)` per boot when `ENCRYPTION_KEY` was unset, causing silent data loss on restart and conflating server-at-rest encryption with E2EE. | **Fixed**: Explicit key lifecycle management; genuine client-side WebCrypto AES-256-GCM E2EE where key material stays in the URL fragment (`#key`) and never touches the server. |
| **SEC-07** | `app/pages/TempNotes.tsx`, `app/src/tools/ghost-note.js` | **HIGH** | Legacy Ghost Note split the 256-bit AES key in half and sent `keyHalf2` to the server while generating links to `/ghost/:code` (a 404 route; `App.tsx` only mounted `/g/:id`). | **Fixed**: Full 256-bit key remains exclusively in client URL fragment (`#k=...`). Server receives only ciphertext, IV, and metadata. Fixed route parity so both `/g/:id` and `/ghost/:id` work seamlessly. |
| **SEC-08** | `app/pages/TempMail.tsx` | **HIGH** | Rendered untrusted email HTML via `dangerouslySetInnerHTML={{ __html: content }}` without strict sanitization or iframe isolation. | **Fixed**: Added strict XSS sanitization via `xss` library with stripped scripts/event handlers and sandboxed rendering. |
| **SEC-09** | `app/pages/QrCodes.tsx`, `app/pages/Portfolio.tsx` | **MEDIUM** | QR Maker leaked user input to `api.qrserver.com` despite `qrcode` npm package being installed locally. Portfolio Maker leaked prompts to `text.pollinations.ai` and injected `picsum.photos`. | **Fixed**: QR codes are now generated 100% locally in-browser/on-server via `qrcode`. Portfolio Maker uses a deterministic local privacy-first template engine with zero third-party data leakage. |
| **SEC-10** | `app/server/routes/trim-link.js`, `app/server/middleware/security.js` | **MEDIUM** | `trim-link.js` only checked `http:`/`https:` protocol, allowing open redirects or SSRF to private/loopback/link-local metadata IPs (`169.254.169.254`, `127.0.0.1`, IPv6 `::1`, `fc00::/7`). | **Fixed**: Implemented comprehensive IPv4/IPv6/DNS-resolution SSRF & safe-URL validator blocking loopback, RFC1918, link-local, cloud metadata, and non-HTTP(S) schemes. |

---

## 3. Architectural Replacements Implemented

1. **Persistence Authority**: Replaced `tgIndex` (Telegram pinned JSON document) and `TgUpload` (Telegram 49MB chunked bot uploads) with a unified, transactional repository and storage adapter (`app/server/storage/Repository.js` and `app/server/storage/StorageAdapter.js`) backed by atomic persistent storage and PostgreSQL-compatible schema migrations (`db/migrations/001_initial_schema.sql`).
2. **Elimination of `tus.kac.pw` Subdomain Hack**: Legacy file share, chat attachments, and short links rewrote URLs to `https://tus.kac.pw/...` and relied on a service worker (`sw.js`) to intercept requests. This broke links outside a pre-registered browser. All share, download, and short-link URLs now resolve cleanly on the canonical origin (`/api/v1/...`, `/d/:code`, `/l/:slug`, `/g/:code`).
3. **Privacy-by-Default Diagnostics**: All client fingerprinting (`getCanvasFingerprint`, `getAudioFingerprint`, `getWebGL`, `getFontCount`, `navigator.getBattery`) has been eradicated. Server logs record only `{ requestId, method, route, status, latencyMs, errorClass }`.

---

## 4. Owner Runbook: Git History Cleanup (After Token Revocation)

Once all 7 Telegram bot tokens have been revoked via `@BotFather`, clean the commit history of your GitHub repository (`Mirapakaya/w8n`) before making the repository public or deploying:

```bash
# 1. Create a full backup clone first
git clone --mirror git@github.com:Mirapakaya/w8n.git w8n-backup.git

# 2. In a working clone, remove w8n.zip and redact historical app/server/config/telegram.js
git filter-repo --path w8n.zip --invert-paths

# 3. Verify zero tokens remain across all historical commits
git log -S "api.telegram.org" -p
git grep -E '[0-9]{8,10}:[A-Za-z0-9_-]{35}' $(git rev-list --all)

# 4. Only after owner verification and approval, push cleaned history
# WARNING: This rewrites history; coordinate with any collaborators first.
git push origin --force --all
git push origin --force --tags
```
