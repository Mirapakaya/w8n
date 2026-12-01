# Security Findings, Dependency Audit, Technical Debt & Architecture ADR

## 1. Security Findings Summary (`SECURITY_FINDINGS.md` Consolidated)

All 10 findings discovered during Phase 0 have been remediated in code:

1. **CRITICAL — Hardcoded Telegram Bot Tokens (`app/server/config/telegram.js` & `w8n.zip`)**: 7 bot tokens and 7 channel IDs were hardcoded. **Fix**: Removed literals, deleted `w8n.zip`, replaced with env vars, and replaced Telegram storage with `Repository` + `StorageAdapter`.
2. **CRITICAL — Covert Hardware Fingerprinting & Spyware Telemetry (`app/lib/logger.ts`, `app/components/ForensicTracker.tsx`, `app/server/utils/forensics.js`, `app/server/routes/logs.js`)**: Harvested Canvas, Audio, WebGL, Fonts, Battery, and GeoIP. **Fix**: Deleted fingerprinting logic, neutralized `/api/log` and `/api/error`, removed `ForensicTracker` spyware behavior.
3. **HIGH — Broken Split-Key E2EE & Route 404 in Ghost Note (`app/src/tools/ghost-note.js`, `app/pages/TempNotes.tsx`)**: Sent half of the AES key (`keyHalf2`) to the server and linked to `/ghost/:code` which returned 404. **Fix**: Full 256-bit key stays exclusively in the URL fragment (`#k=...`), server stores only `{ ciphertext, iv }`, and both `/g/:id` and `/ghost/:id` are routed.
4. **HIGH — Stored/Reflected XSS in Burner Mail (`app/pages/TempMail.tsx`) & Portfolio (`app/server/routes/portfolio.js`)**: Raw `dangerouslySetInnerHTML` on incoming emails and raw `text/html` serving on `/api/portfolio/:code`. **Fix**: Sanitized email HTML with `xss` and added strict sandbox CSP headers (`Content-Security-Policy: sandbox allow-scripts; default-src 'none'; style-src 'unsafe-inline' https://cdn.tailwindcss.com; img-src data: https:;`) on hosted portfolio previews.
5. **HIGH — SSRF & Open Redirect in Trim Link & Social Downloader (`app/server/routes/trim-link.js`, `app/server/routes/social.js`, `app/server/middleware/security.js`)**: Weak URL check allowed IPv6 loopback (`::1`), link-local metadata (`169.254.169.254`), and private ranges. **Fix**: Unified `validateExternalUrl()` checking both IPv4 and IPv6 private/loopback/link-local/metadata ranges across DNS resolution.
6. **HIGH — Unauthenticated Socket.IO Room Broadcasts (`app/server/index.js`)**: Any socket could emit `send_message` or `whiteboard_update` to any `roomId` without joining or payload size checks. **Fix**: Enforced room membership checks (`socket.rooms.has(roomId)`), room ID regex validation, and payload size caps.
7. **MEDIUM — Broken `tus.kac.pw` External Subdomain Rewrites (`app/pages/FileShare.tsx`, `app/pages/TempChat.tsx`, `app/pages/ShortLinks.tsx`, `app/public/sw.js`)**: Hardcoded rewrites to `https://tus.kac.pw/...` failed unless the recipient already had the service worker active on that domain. **Fix**: All share and short links use canonical first-party paths (`/d/:code`, `/l/:slug`, `/api/v1/share/download/:code`).
8. **MEDIUM — Unnecessary Third-Party Data Leaks in QR Maker & Portfolio Maker (`app/pages/QrCodes.tsx`, `app/pages/Portfolio.tsx`)**: Sent QR text to `api.qrserver.com` and portfolio prompts to `text.pollinations.ai`. **Fix**: Replaced with 100% local `qrcode` generation and local static HTML portfolio builder.

---

## 2. Dependency & Technical Debt Audit (`DEPENDENCY_AUDIT.md` & `TECHNICAL_DEBT.md`)

- **Unused / Redundant Server Files**: The legacy codebase had three parallel half-finished storage layers (`app/server/core/tg*.js`, `app/server/lib/tg*.js`, and `app/server/storage/*.js`), two of which imported a non-existent `../../config/telegram_config.js`.
  - **Resolution**: Consolidated all persistence through `app/server/storage/Repository.js` and `app/server/storage/StorageAdapter.js`, while keeping `tgIndex` as a backwards-compatible facade delegating to `Repository` so no route breaks.
- **High-Memory Multer Uploads**: Legacy `warp-share.js` buffered up to `1 GB × 10 files` in `multer.memoryStorage()`, creating an immediate OOM DoS vector on small OCI/cloud instances.
  - **Resolution**: Bounded upload limits (`MAX_UPLOAD_BYTES`, default 100MB per file, max 5 files per batch) with safe filename sanitization and disk/stream-backed storage adapter.

---

## 3. ADR-0001 & ADR-0002: Target Modular Monolith, PostgreSQL & Storage Architecture

- **Context**: `w8n` needs reliable, low-cost, privacy-preserving persistence that can run self-contained in local development/preview AND deploy cleanly to Oracle Cloud Infrastructure (OCI) with PostgreSQL and OCI Object Storage / Persistent Volume.
- **Decision**:
  1. **Modular Monolith**: Single Node.js 20+ service hosting the static Vite SPA and `/api/v1` + Socket.IO server behind Caddy/Cloudflare in production.
  2. **Database Authority**: PostgreSQL schema defined in `db/migrations/001_initial_schema.sql` (covering `ephemeral_items`, `file_blobs`, `chat_rooms`, `chat_messages`, `short_links`, and `audit_events`). When `DATABASE_URL` is not provisioned (such as local single-container preview), `Repository.js` uses an atomic, journaled persistent JSON-on-disk store (`./data/w8n_store.json`) with identical async repository semantics and automatic 60-second expiry reaping.
  3. **Blob Storage**: `StorageAdapter.js` writes encrypted/ephemeral blobs to `./data/storage/` (persistent volume) with SHA-256 integrity checksums and supports S3-compatible OCI Object Storage (`OCI_S3_ENDPOINT`) via environment configuration.
  4. **Genuine WebCrypto E2EE**: Standardized in `app/src/lib/crypto.js` using browser-native WebCrypto `AES-GCM` (256-bit) and `PBKDF2-SHA256` (100,000 iterations for room passphrases) with URL `#fragment` key transport so private keys never touch HTTP requests, server logs, or Referer headers.
