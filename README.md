# w8n (watermelon)

> **Use it. Lose it. Nobody else sees it.**

**w8n** (`w` + 8 letters + `n` = **watermelon**, always lowercase) is a privacy-first, zero-knowledge, ephemeral toolkit engineered to run inside **5–10% of a single Oracle Cloud Always Free Ampere A1 VM** (`0.40 OCPU`, `640 MB RAM`, `10 GB Disk`) behind Caddy and Cloudflare.

---

## Non-Negotiable Architecture Guarantees

1. **Zero-Knowledge Client Pre-E2EE Compression (`Gzip → AES-256-GCM`)**:
   - Encrypted ciphertext is high-entropy and incompressible by HTTP/Caddy gzip. Therefore, `w8n` compresses plaintext in the browser via native `CompressionStream('gzip')` (`W8NZ` authenticated envelope) **before** encrypting with WebCrypto `AES-256-GCM` (96-bit CSPRNG IV).
   - The 256-bit key lives strictly in the URL `#fragment` (`#...`), which browsers never transmit in HTTP requests. The server enforces a zero-knowledge payload guard (`hasZeroKnowledgeViolation`) that rejects any request body containing `key`, `secret`, `secretKey`, `passphrase`, `password`, or `plaintext`.
2. **Zero Tracking & Zero Third-Party Browser Requests**:
   - `w8n` never logs or stores IP addresses, user agents, cookies, or browser fingerprints.
   - All CSS (Tailwind via PostCSS), QR rendering, and WebCrypto routines are self-hosted so the browser makes **zero requests to third-party origins**.
   - **Single Disclosed Exception**: Optional **Cloudflare Turnstile** (`challenges.cloudflare.com`), lazy-loaded only when `TURNSTILE_ENABLED=true` and the user initiates a create action, forwarding zero visitor IPs, and disabled by default (`TURNSTILE_ENABLED=false`) for self-hosters.
3. **Zero-IP-Persistence Rate Limiting**:
   - Abusive bursts are throttled using an hourly-rotating blind HMAC-SHA256 bucket (`HMAC(secret + ':' + hourEpoch, scope + ':' + ip).slice(0, 20)`) stored only in ephemeral RAM for 60 seconds.
4. **Strict Zod Boot Validation**:
   - All environment variables are validated with Zod at startup (`app/server/config/env.ts`). In `NODE_ENV=production`, the server refuses to boot without a 32+ character `HMAC_RATE_LIMIT_SECRET`.
5. **5–10% Oracle Cloud Always Free Resource Governor**:
   - Out of the full Oracle Cloud Always Free Ampere A1 entitlement (`4 OCPU`, `24 GB RAM`, `200 GB Block Volume`), `w8n` + `Caddy` are hard-capped via Docker cgroups and runtime governors to:
     - **CPU**: `0.40 OCPU` (`0.35` `w8n-app` + `0.05` `caddy` = `10%` of Free Tier)
     - **RAM**: `640 MB` (`512 MB` `w8n-app` with `384 MB` V8 heap + `128 MB` `caddy` = `2.6%` of Free Tier; SQLite WAL cache capped at `12 MB`)
     - **Disk**: `10 GB` (`MAX_STORAGE_BYTES=10737418240` = `5%` of `200 GB` Free Tier) with an **85% High-Water-Mark Self-Healing Eviction Governor** (`FilesystemBlobStore.evictToFit`) that automatically evicts nearest-to-expiry blobs before disk exhaustion can occur.

---

## Active Tool Suite (13 Utilities + Privacy Center)

| # | Tool | Route(s) | Cryptographic & Storage Posture |
| :--- | :--- | :--- | :--- |
| 1 | **Ghost Note** | `/notes`, `/g/:id`, `/ghost/:id` | Client Pre-E2EE Gzip + WebCrypto `AES-256-GCM` (`#fragment` key), burn-on-read + `burnToken` early destruction |
| 2 | **Warp Share** | `/files`, `/d/:code` | Client Pre-E2EE Gzip + `AES-256-GCM` (`#fragment` key) by default, 6-char CSPRNG code, SHA-256 verification, 25 MB cap |
| 3 | **Text Drop** | `/paste`, `/paste/:id`, `/n/:id` | Client Pre-E2EE Gzip + `AES-256-GCM` (`#fragment` key) by default, 12 syntax modes, optional burn-after-read |
| 4 | **Trim Link** | `/links`, `/l/:slug`, `/s/:slug` | First-party URL shortener with IPv4/IPv6/metadata SSRF blocklist and zero server-side URL fetching |
| 5 | **Key Gen** | `/passwords` | 100% browser RAM CSPRNG password & passphrase generator with live entropy bits calculation |
| 6 | **QR Maker** | `/qr` | 100% browser RAM QR code generator (URL, Text, Wi-Fi) with PNG download and zero external calls |
| 7 | **Secret Chat** | `/chat`, `/chat/:roomId` | Real-time Socket.IO room with client `PBKDF2-SHA256` (100k iterations) + `AES-256-GCM` passphrase E2EE (max 16 peers/room) |
| 8 | **Burner Mail** | `/mail` | **Not E2EE (Plaintext Inbound Notice)** — Disposable inbox (capped at 25 msgs / 64 KB) with CSPRNG OTP simulator & instant wipe |
| 9 | **Secure Meet** | `/meet`, `/meet/:roomId` | Same-origin P2P WebRTC audio/video room with local media preview |
| 10 | **Whiteboard** | `/board` | Real-time collaborative canvas with dark/light paper modes and PNG export |
| 11 | **Voice Memo** | `/voice` | Browser audio recorder with local WebM download or optional 96h `FilesystemBlobStore` share (15 MB cap) |
| 12 | **Screen Rec** | `/screen` | Display & audio stream capture with instant local WebM save or optional 96h share (25 MB cap) |
| 13 | **Converter** | `/convert` | 100% browser RAM file conversion (`Image ↔ PDF`, `PNG/JPEG/WebP`, `JSON ↔ CSV`, `Markdown → HTML`) |
| 14 | **Privacy Center** | `/more`, `/privacy`, `/security` | LocalStorage/IndexedDB inspector, JSON export, 1-click local wipe, live Pre-E2EE Gzip + AES-GCM self-test, and OCI budget telemetry |

*(Permanently cut from product: Portfolio page, social-media Downloader, and server-side converter.)*

---

## Verification & Local Development Commands

```bash
# 1. Install dependencies
npm install

# 2. Typecheck, lint, run unit & security tests, and build production bundle
npm run typecheck
npm run lint
npm test
npm run build
npm run verify

# 3. Start local server (Express + Socket.IO + Vite on port 3000)
npm run dev
```

---

## Oracle Cloud Always Free (5–10% Budget) Deployment (`AI Studio → GitHub → Oracle Cloud`)

```bash
# On your Oracle Cloud Always Free Ampere A1 VM (Ubuntu 24.04 arm64):
git clone https://github.com/Mirapakaya/w8n.git
cd w8n/deploy/oci

# Generate a 32-byte production HMAC secret (never committed to git)
export W8N_DOMAIN="w8n.yourdomain.com"
export HMAC_RATE_LIMIT_SECRET="$(openssl rand -hex 32)"

# Launch w8n-app (0.35 OCPU / 512MB RAM) + Caddy (0.05 OCPU / 128MB RAM)
docker compose up -d --build
```
