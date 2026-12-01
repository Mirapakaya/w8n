# Changelog — w8n

## [2.0.0] — 2026-11-30 (`rebuild/w8n-foundation`)

### Security & Privacy Remediation (CRITICAL)
- **Removed Hardcoded Telegram Credentials**: Replaced all hardcoded bot tokens and channel IDs in `app/server/config/telegram.js` with environment variable placeholders and removed `w8n.zip` from the workspace.
- **Eradicated Covert Fingerprinting & Spyware Telemetry**: Removed Canvas, AudioContext, WebGL, Font enumeration, Battery API harvesting, click/scroll tracking, and third-party GeoIP lookups (`app/lib/logger.ts`, `app/components/ForensicTracker.tsx`, `app/server/utils/forensics.js`, `app/server/routes/logs.js`).
- **Genuine Zero-Knowledge Client-Side E2EE**: Fixed Ghost Note encryption so the full 256-bit WebCrypto `AES-GCM` key remains in the URL `#fragment` (`#k=...`) and never touches the server. Fixed broken `/ghost/:id` route parity.
- **SSRF, XSS & Socket.IO Hardening**: Implemented strict IPv4/IPv6/DNS SSRF filtering on Trim Link and Media Extractor, sanitized Burner Mail HTML via `xss`, added sandbox CSP headers to hosted portfolios, and enforced room membership checks on Socket.IO events.

### Architecture & Persistence
- **Authoritative Repository & Storage Adapter**: Replaced Telegram channel storage (`tgIndex`, `TgUpload`) and broken `tus.kac.pw` subdomain rewrites with `Repository.js`, `StorageAdapter.js`, and PostgreSQL schema migration `db/migrations/001_initial_schema.sql`.

### Complete Dark-First UI Redesign (Blintzy Reference Translation)
- **w8n Brand & Dark-First Theme**: Redesigned all 16 routes with a deliberate Dark-First palette (`#090A0D` carbon obsidian canvas, `#12151C` surface, `#F43F5E` restrained watermelon accent), `Plus Jakarta Sans` + `DM Sans` + `IBM Plex Mono` typography, persistent desktop sidebar + 3-zone top bar + responsive mobile navigation, and persisted manual theme switching.
