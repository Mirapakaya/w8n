# w8n (`https://w8n.pw`)

**Product:** `w8n` (numeronym for `"watermelon"`: `"w" + 8 letters + "n"`)  
**Company / Owner:** **Phireox Technologies Pvt Ltd**  
**Primary Domain:** `https://w8n.pw`  

---

## 1. Overview

**w8n** is a dark-first, privacy-focused web utility platform operated by **Phireox Technologies Pvt Ltd**. It brings 15 ephemeral and local browser utilities into one unified web application with explicit per-tool security boundaries:

- **Browser-Encrypted Utilities (`AES-256-GCM` with key in URL `#fragment` or `PBKDF2-SHA256` passphrase):**
  - **Ghost Note** (`/notes`, `/g/:id`, `/ghost/:id`) — Burn-after-read encrypted notes with pre-encryption W8NZ Gzip compression.
  - **Warp Share** (`/files`, `/d/:code`) — Encrypted file transfer with 6-digit pickup codes and SHA-256 digest verification.
  - **Text Drop** (`/paste`, `/paste/:id`, `/n/:id`) — Encrypted or plaintext developer pastebin.
  - **Secret Chat** (`/chat`, `/chat/:roomId`) — Ephemeral in-memory chat rooms encrypted via PBKDF2-SHA256 (100,000 iterations) + AES-256-GCM.
- **Local Browser Studio Utilities (100% Client RAM Execution, 0 Server Uploads):**
  - **Key Gen** (`/passwords`) — WebCrypto CSPRNG password & diceware passphrase generator.
  - **QR Maker** (`/qr`) — Local HTML5 Canvas / SVG QR code generator.
  - **File Converter** (`/convert`) — In-browser Image, PDF, JSON, and CSV converter.
  - **Portfolio Maker** (`/portfolio`) — Sanitized single-file HTML portfolio builder.
- **Transport-Encrypted & Collaborative Utilities (TLS in transit, ≤ 96h TTL reaper):**
  - **Burner Mail** (`/mail`) — Disposable inbox viewer & local OTP verification simulator (explicitly badged `Not E2EE (Plaintext)`).
  - **Trim Link** (`/links`, `/l/:slug`, `/s/:slug`) — First-party URL shortener with RFC 1918/IPv6 SSRF protection.
  - **Secure Meet** (`/meet`, `/meet/:roomId`) — Peer-to-peer WebRTC (`DTLS-SRTP`) audio/video rooms.
  - **Whiteboard** (`/board`) — Live collaborative sketchpad with local PNG export.
  - **Voice Memo** (`/voice`) & **Screen Rec** (`/screen`) — Local browser media recording with optional temporary share links.
  - **Settings & Crypto Self-Test** (`/more`, `/settings`) — Live WebCrypto AES-256-GCM self-test, resource budget inspector, and local storage wipe.

---

## 2. Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

Run verification suites:
```bash
npm test          # 12 automated unit & security regression tests
npm run lint      # Full TypeScript typecheck
npm run build     # Production Vite bundle into dist/
```

---

## 3. Complete Documentation Suite (`docs/`)

- [`docs/IMPLEMENTATION_STATUS.md`](docs/IMPLEMENTATION_STATUS.md) — Phase 0–8 completion ledger
- [`docs/GETTING_STARTED.md`](docs/GETTING_STARTED.md) — Local development & test commands
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — System topology & data-flow classes
- [`docs/ROUTES_AND_FEATURES.md`](docs/ROUTES_AND_FEATURES.md) — Complete route & feature matrix
- [`docs/API.md`](docs/API.md) — REST, WebSocket & `/api/openapi.json` specification
- [`docs/DATABASE.md`](docs/DATABASE.md) — SQLite WAL, PostgreSQL migrations & OCI Object Storage adapter
- [`docs/DEPLOY_ORACLE_CLOUD.md`](docs/DEPLOY_ORACLE_CLOUD.md) — Oracle Cloud Always Free deployment runbook
- [`docs/CLOUDFLARE.md`](docs/CLOUDFLARE.md) — Cloudflare DNS, TLS, and cache bypass configuration
- [`docs/ENVIRONMENT_VARIABLES.md`](docs/ENVIRONMENT_VARIABLES.md) — Zod-validated environment variables
- [`docs/SECURITY.md`](docs/SECURITY.md) — Threat model & per-tool cryptographic boundaries
- [`docs/PRIVACY_DATA_MAP.md`](docs/PRIVACY_DATA_MAP.md) — Data inventory & pre-publication statutory checklist
- [`docs/BACKUP_RESTORE.md`](docs/BACKUP_RESTORE.md) — Operational backup & node recovery guide
- [`docs/OPERATIONS.md`](docs/OPERATIONS.md) — Health monitoring, abuse takedowns & key rotation
- [`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md) — Engineering & honest-messaging standards
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — 3-year product & engineering roadmap (2026–2029)

---

© 2026 **Phireox Technologies Pvt Ltd**. All rights reserved.
