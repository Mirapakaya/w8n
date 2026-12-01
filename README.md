# w8n (watermelon)

**w8n** (`w` + 8 letters + `n` = **watermelon**, always lowercase) is a privacy-first suite of web utilities, zero-knowledge encrypted sharing tools, and ephemeral collaboration workspaces.

## Core Principles

- **Privacy & Security by Default**: Zero hardware fingerprinting (no Canvas, AudioContext, WebGL, Font, or Battery harvesting), zero hidden analytics, and zero third-party GeoIP tracking.
- **Verifiable Client-Side E2EE**: For **Ghost Note**, **Warp Share (E2EE mode)**, **Text Drop (E2EE mode)**, and **Secret Chat (Passphrase E2EE)**, data is encrypted in the browser using WebCrypto `AES-256-GCM` before leaving the device. Decryption keys stay in the URL `#fragment` and are never transmitted to the server.
- **Local-First Utilities**: **Key Gen**, **QR Maker**, **File Converter**, and **Site Builder** execute 100% locally in your browser without sending your inputs to external third parties.
- **Honest Third-Party Disclosures**: Where an external relay is required (**Burner Mail** via `mail.tm`, **Secure Meet** via Jitsi WebRTC, **Media Extractor**), the data flow is transparently disclosed prior to use.
- **Dark-First Design System**: Inspired by architectural workspace clarity, engineered dark-first (`#090A0D` carbon canvas with a restrained watermelon `#F43F5E` accent) and an optional persisted light theme.

---

## Tool Suite (16 Routes)

1. **Ghost Note** (`/notes`, `/g/:id`, `/ghost/:id`) — Client-side AES-256-GCM zero-knowledge self-destructing notes.
2. **Warp Share** (`/files`, `/d/:code`) — Direct code-based file transfer & 96h encrypted cloud drops with QR codes.
3. **Text Drop** (`/paste`, `/paste/:id`, `/n/:id`) — Code & text pastebin with syntax modes, optional client E2EE, and burn-after-read.
4. **Trim Link** (`/links`, `/l/:slug`, `/s/:slug`) — SSRF-hardened short links with click counters and 96h auto-expiry.
5. **Key Gen** (`/passwords`) — In-browser CSPRNG password & passphrase generator with live entropy bits calculation.
6. **QR Maker** (`/qr`) — 100% local scannable QR code generator (PNG/SVG) with optional 96h share link.
7. **Secret Chat** (`/chat`, `/chat/:roomId`) — Ephemeral multi-peer rooms with PBKDF2/AES-GCM client E2EE, self-destruct timers, and file sharing.
8. **Burner Mail** (`/mail`) — Disposable inbox with XSS-sanitized email viewer and instant local sandbox fallback.
9. **Secure Meet** (`/meet`, `/meet/:roomId`) — Ephemeral audio/video conferencing with explicit pre-join consent.
10. **Whiteboard** (`/board`) — Real-time collaborative canvas with dark/light paper modes, undo/redo, and PNG export.
11. **Voice Memo** (`/voice`) — Browser audio recorder with real-time spectrum visualizer and local WebM save or 96h share.
12. **Screen Rec** (`/screen`) — Display & audio capture with instant local WebM download or 96h share.
13. **File Converter** (`/convert`) — In-browser format conversion (`Image ↔ PDF`, `PNG/JPEG/WebP`, `JSON ↔ CSV`, `Markdown → HTML`).
14. **Media Extractor** (`/social`) — Public social stream inspector and SSRF-validated proxy downloader.
15. **Site Builder** (`/portfolio`) — Local single-file responsive portfolio generator with live preview, raw HTML export, and 96h hosting.
16. **Privacy & Security Center** (`/more`, `/settings`) — Theme toggle, storage inspector, 1-click JSON export, 1-click total data wipe, and E2EE architecture documentation.

---

## Quickstart & Commands

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (copy template; no external keys needed for local run)
cp .env.example .env

# 3. Run unit & security regression tests
npx --yes tsx --test app/tests/w8n.test.ts

# 4. Start development server (Express + Socket.IO + Vite on port 3000)
npm run dev

# 5. Build production bundle
npm run build
```

## Documentation Index

- **Security Incident & Remediation Runbook**: [`docs/security/INCIDENT_AND_REMEDIATION.md`](docs/security/INCIDENT_AND_REMEDIATION.md)
- **Blintzy Visual Reference Audit**: [`docs/design/REFERENCE_AUDIT.md`](docs/design/REFERENCE_AUDIT.md)
- **w8n Dark-First Design System**: [`docs/design/DESIGN_SYSTEM.md`](docs/design/DESIGN_SYSTEM.md)
- **Screen & Route Coverage Matrix**: [`docs/design/SCREEN_COVERAGE.md`](docs/design/SCREEN_COVERAGE.md)
- **Repository, Feature, API & Privacy Audits**: [`docs/audit/`](docs/audit/)
- **Threat Model, OCI Deployment, Cloudflare & Roadmap**: [`docs/architecture/ARCHITECTURE_AND_DEPLOYMENT.md`](docs/architecture/ARCHITECTURE_AND_DEPLOYMENT.md)
- **Phase Execution Progress**: [`docs/PROGRESS.md`](docs/PROGRESS.md)
