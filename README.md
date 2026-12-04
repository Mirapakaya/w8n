# w8n (`https://w8n.pw`)

**w8n** ("watermelon") is a suite of ephemeral and local browser tools operated by **Phireox Technologies Pvt Ltd**.

## Workspace Layout & License Split

| Path | Purpose | License |
| :--- | :--- | :--- |
| `web/` | SvelteKit static frontend (`@sveltejs/adapter-static`, precompressed), with full upstream `CC-BY-NC-SA-4.0` attribution in [`web/README.md`](./web/README.md), [`web/LICENSE`](./web/LICENSE), and `/about/credits` | `CC-BY-NC-SA-4.0` |
| `packages/core/` | `@w8n/core` shared client-side encryption, `W8NZ` pre-encryption Gzip envelope, STREAM chunking, group ratchet, WebRTC media frame transform, and SHA-256 Proof-of-Work primitives | `MIT` |
| `app/server/` | Express 5 + Socket.IO + inbound SMTP receiver + Node 24 native SQLite (`node:sqlite` WAL with `secure_delete = ON`) + filesystem ciphertext blob store with single nonced CSP and in-house Proof-of-Work anti-abuse | `MIT` |
| `packages/version-info/` | Build metadata helper for static bundle versioning | `MIT` |
| `deploy/oci/` | Multi-stage `linux/amd64` container build, zero-build GHCR `compose.prod.yaml`, reverse-proxy config, `coturn` STUN/TURN config, and systemd auto-pull timer (`w8n-deploy`) | `MIT` |

## Tools & How to Text / Use

- **share** (`/`) — Drop a file, paste text, or paste a URL into the omnibox. Files are split into chunked encrypted uploads (`<= 8 MB` chunks) and shared via a link whose decryption key stays in the `#` fragment.
- **notes** (`/notes`) — Send burn-after-read **ghost notes** (`#CODE.KEY`) or encrypted **text drops** (`#drop:CODE.KEY`) with peek and manual burn support.
  1. Open `/notes`, choose **ghost note** (one-time read) or **text drop** (multi-read snippet), type your text, and click **create**.
  2. Copy and share the generated link. The recipient opens it to decrypt the text locally in their browser.
- **chat** (`/chat`) — Live ephemeral text chat rooms (`/chat#ROOM.KEY`) with forward-secret per-message ratcheting and key rotation on join/leave.
  1. Open `/chat`, create a new room (or paste an existing invite link), and share the full URL including the `#` fragment.
  2. Type messages in the room; click **nuke** at any time to clear the room for everyone.
- **mail** (`/mail`) — Real inbound temporary email addresses (`@mail.w8n.pw`, 1-hour lifetime). Inbound mail received over SMTP is immediately sealed to your browser's public key before storage.
- **convert** (`/convert`) — In-browser media container remuxer (`libav.js` Web Worker) and Canvas image format converter (`PNG`, `JPEG`, `WebP`).
- **tools** (`/tools/*`):
  - **private links** (`/tools/links`) — Client-encrypted short links (`/l/SLUG#KEY`) with optional one-click burn; destination URLs are decrypted only in the recipient's browser.
  - **qr maker** (`/tools/qr`) — Local SVG QR code generator (`uqr`).
  - **key gen** (`/tools/keys`) — Local password, hex, base64url, and passphrase generator.
  - **meet** (`/tools/meet`) — Encrypted 4-peer WebRTC audio/video mesh rooms backed by self-hosted `coturn` STUN/TURN credentials (`/api/v1/meet/ice`).
  - **whiteboard** (`/tools/board`) — Collaborative drawing canvas with ratcheted stroke sync and encrypted snapshot persistence.
  - **voice memo** (`/tools/voice`) — Local microphone recorder (`audio/webm`) with client-encrypted share upload.
  - **screen rec** (`/tools/screen`) — Local display recorder (`video/webm`) with client-encrypted share upload.

## How to Test

### Prerequisites

- Node.js `>= 24`
- `pnpm >= 9`

Install dependencies once from the repository root:

```bash
pnpm install
```

### 1. Run the Automated Test Suite

Runs unit tests, cryptographic known-answer tests, wire-parser fuzzing, SQLite/blob storage tests, Proof-of-Work checks, and live end-to-end HTTP, Socket.IO, and TCP SMTP integration tests (`app/tests/w8n.test.ts`):

```bash
pnpm test
```

### 2. Run the Full Verification Pipeline

Runs branding/copy checks, vendor-leak/source-map checks, Svelte/TypeScript typechecks, the full test suite, and both frontend + server production builds:

```bash
pnpm run verify
```

Or run individual checks:

```bash
pnpm run check:branding
pnpm run check:vendors
pnpm run typecheck
pnpm test
pnpm run build
bash scripts/check-large-files.sh
pnpm audit --prod
```

### 3. Manual Local Smoke Test

Build the static frontend and compiled server, then start the production runtime locally on `http://localhost:3000`:

```bash
pnpm run build
NODE_ENV=development PORT=3000 SMTP_PORT=2525 pnpm start
```

Or run directly in dev mode with `tsx`:

```bash
PORT=3000 SMTP_PORT=2525 pnpm run dev
```

Verify key endpoints in a second terminal:

```bash
# Health & security headers
curl -i http://localhost:3000/api/v1/health

# Public runtime config
curl -s http://localhost:3000/api/v1/config

# security.txt
curl -s http://localhost:3000/.well-known/security.txt
```

### 4. Manual Browser Testing Checklist

1. **Ghost Notes & Text Drops (`/notes`)**: Create a burn-after-read note, open the share URL in a private window, confirm it decrypts, refresh, and confirm it returns gone/404.
2. **Encrypted Chat (`/chat`)**: Open the same `/chat#ROOM.KEY` URL in two browser tabs, exchange messages, and test the **nuke** button.
3. **Private Links (`/tools/links`)**: Shorten a URL with one-click burn enabled, open the link in a second tab, verify client-side decryption and redirect preview, then confirm a second visit fails.
4. **Burner Mail (`/mail`)**: Generate an `@mail.w8n.pw` address and send a test SMTP message to `127.0.0.1:2525` (or wait for inbound MX delivery in production), then refresh the inbox to confirm local decryption.
5. **Whiteboard (`/tools/board`) & Meet (`/tools/meet`)**: Open the same room link in two tabs and verify live encrypted drawing sync and peer media connection.

### 5. Production TLS Check

Verify hybrid key exchange on the deployed domain:

```bash
openssl s_client -connect w8n.pw:443 -tls1_3 -groups X25519MLKEM768 </dev/null
```

## Production Deployment (`w8n-watermelon` x86_64)

Production never runs image builds or `svelte-check` on the 1 GB production VM. GitHub Actions (`.github/workflows/image.yml`) runs `pnpm run verify`, builds the `linux/amd64` image (`deploy/oci/Dockerfile`), and pushes to `ghcr.io/<owner>/<repo>:latest`. The server's systemd timer (`w8n-deploy.timer`) pulls and restarts only when the image digest changes. See [`ops/DEPLOY.md`](./ops/DEPLOY.md), [`docs/SECURITY.md`](./docs/SECURITY.md), and [`scripts/install-server.sh`](./scripts/install-server.sh).

© 2026 **Phireox Technologies Pvt Ltd**.
