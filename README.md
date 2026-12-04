# w8n (`https://w8n.pw`)

**w8n** ("watermelon") is a suite of ephemeral and local browser tools operated by **Phireox Technologies Pvt Ltd**.

## Workspace Layout & License Split (`D8`)

| Path | Purpose | License |
| :--- | :--- | :--- |
| `web/` | SvelteKit static frontend (`@sveltejs/adapter-static`), with full upstream `CC-BY-NC-SA-4.0` attribution in [`web/README.md`](./web/README.md), [`web/LICENSE`](./web/LICENSE), and `/about/credits` | `CC-BY-NC-SA-4.0` |
| `packages/core/` | `@w8n/core` shared WebCrypto encryption, `W8NZ` pre-encryption Gzip envelope, and SHA-256 Proof-of-Work primitives | `MIT` |
| `app/server/` | Express 5 + Socket.IO + Node 24 native SQLite (`node:sqlite` WAL) + filesystem ciphertext blob store with single nonced CSP and in-house Proof-of-Work anti-abuse | `MIT` |
| `packages/version-info/` | Build metadata helper for static bundle versioning | `MIT` |
| `deploy/oci/` | Multi-stage `linux/amd64` container build, zero-build GHCR `compose.prod.yaml`, reverse-proxy config, and systemd auto-pull timer (`w8n-deploy`) | `MIT` |

## Tools (`D11`, `D13`)

- **share** (`/`) — Chunked resumable client-encrypted file transfer (`<= 8 MB` chunks, `#share=CODE.KEY`), quick Ghost Notes, and SSRF-guarded Trim Links from the omnibox.
- **notes** (`/notes`) — Burn-after-read Ghost Notes (`#CODE.KEY`) and encrypted Text Drops (`#drop:CODE.KEY`) with peek and manual burn support.
- **chat** (`/chat`) — Real-time Socket.IO rooms encrypted in-browser with the room key in the URL hash (`/chat#ROOM.KEY`).
- **mail** (`/mail`) — Disposable verification/OTP sandbox inbox with explicit unencrypted-SMTP disclosure.
- **convert** (`/convert`) — In-browser media container remuxer (`libav.js` Web Worker) and Canvas image format converter (`PNG`, `JPEG`, `WebP`).
- **tools** (`/tools/*`):
  - **trim link** (`/tools/links`) — Short links with DNS-rebinding/SSRF guard and click counter.
  - **qr maker** (`/tools/qr`) — Local SVG QR code generator (`uqr`).
  - **key gen** (`/tools/keys`) — Local WebCrypto password, hex, base64url, and passphrase generator.
  - **secure meet** (`/tools/meet`) — Peer-to-peer WebRTC room with `rtc-signal` coordination.
  - **whiteboard** (`/tools/board`) — Collaborative canvas with live stroke sync and room snapshot persistence.
  - **voice memo** (`/tools/voice`) — Local microphone recorder (`audio/webm`) with client-encrypted share upload.
  - **screen rec** (`/tools/screen`) — Local display recorder (`video/webm`) with client-encrypted share upload.

## Verification & Build Commands

```bash
pnpm run check:branding
pnpm run typecheck
pnpm test
pnpm run build
pnpm run verify
bash scripts/check-large-files.sh
pnpm audit --prod
```

## Production Deployment (`w8n-watermelon` x86_64)

Production never runs image builds or `svelte-check` on the 1 GB production VM. GitHub Actions (`.github/workflows/image.yml`) runs `pnpm run verify`, builds the `linux/amd64` image (`deploy/oci/Dockerfile`), and pushes to `ghcr.io/<owner>/<repo>:latest`. The server's systemd timer (`w8n-deploy.timer`) pulls and restarts only when the image digest changes. See [`ops/DEPLOY.md`](./ops/DEPLOY.md) and [`scripts/install-server.sh`](./scripts/install-server.sh).

© 2026 **Phireox Technologies Pvt Ltd**.
