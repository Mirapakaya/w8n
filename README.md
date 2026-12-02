# w8n (`https://w8n.pw`)

**w8n** ("watermelon") is a suite of ephemeral and local browser tools operated by **Phireox Technologies Pvt Ltd**.

## Tools

- **share** (`/`) — Warp Share encrypted file transfer, Ghost Note quick notes, and Trim Link URL shortener from the omnibox.
- **notes** (`/notes`) — Ghost Note (burn-after-read encrypted notes) and Text Drop (plain or encrypted snippets).
- **chat** (`/chat`) — Secret Chat ephemeral rooms encrypted in your browser with the room key in the URL hash.
- **mail** (`/mail`) — Burner Mail temporary inboxes (received as plain email, not encrypted at rest).
- **convert** (`/convert`) — Local media remuxer (`libav.js`) and local image format converter (`PNG`, `JPEG`, `WebP`).
- **tools** (`/tools/*`):
  - **trim link** (`/tools/links`)
  - **qr maker** (`/tools/qr`)
  - **key gen** (`/tools/keys`)
  - **secure meet** (`/tools/meet`)
  - **whiteboard** (`/tools/board`)
  - **voice memo** (`/tools/voice`)
  - **screen rec** (`/tools/screen`)

## Commands

```bash
pnpm check:branding
pnpm --filter @w8n/web check
pnpm test
pnpm --filter @w8n/web build
npm run dev
```

© 2026 **Phireox Technologies Pvt Ltd**.
