# API & Socket.IO Inventory — w8n

All HTTP routes are available under both `/api/v1/*` (canonical versioned API) and `/api/*` (backward-compatible alias for existing client modules). Every response includes an `X-Request-Id` header and standardized error JSON (`{ error: { code, message, requestId } }` alongside top-level `error` string for legacy client compatibility).

---

## 1. HTTP REST Endpoints

| Endpoint | Method | Purpose | Request Validation | Rate Limit | Auth / Capability |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/v1/health`, `/api/ping` | `GET` | Liveness & readiness probe | None | 120 / min | Public (minimal status) |
| `/api/v1/ghost/create` | `POST` | Store client-encrypted Ghost Note | `ciphertext` (base64, max 1MB), `iv` (base64), `burnAfterRead` (bool), `maxReads` (1–100) | 30 / min | Public anonymous capability |
| `/api/v1/ghost/:code` | `GET` | Retrieve & decrement/burn Ghost Note | `code` (`^[A-Z0-9-]{4,16}$`) | 60 / min | Capability code in path; decryption key never sent to server |
| `/api/v1/share/upload` | `POST` | Upload 1–10 files to Warp Share | Multipart `file` (max 100MB default configurable), optional `code`, `encrypted` flag | 30 / hour | Public anonymous capability |
| `/api/v1/share/check/:code` | `GET` | Check file metadata & expiry | `code` (`^[A-Z0-9-]{4,16}$`) | 60 / min | Capability code |
| `/api/v1/share/download/:code` | `GET` | Download single file or ZIP archive | `code` (`^[A-Z0-9-]{4,16}$`) | 60 / min | Capability code |
| `/api/v1/text/drop` | `POST` | Create Text Drop paste | `text` (1B–500KB), `language`, `burnAfterRead`, `title`, `encrypted`, `iv` | 30 / min | Public anonymous capability |
| `/api/v1/text/:code` | `GET` | Retrieve Text Drop paste | `code` (`^[A-Z0-9-]{4,16}$`) | 60 / min | Capability code |
| `/api/v1/link/create` | `POST` | Create SSRF-validated short link | `url` (valid `http`/`https`, non-private IP/DNS) | 30 / min | Public anonymous capability |
| `/api/v1/link/:slug`, `/l/:slug` | `GET` | Redirect short link (302) | `slug` (`^[A-Z0-9-]{4,16}$`) | 120 / min | Public capability |
| `/api/v1/link/:slug/stats` | `GET` | Get short link click count & expiry | `slug` (`^[A-Z0-9-]{4,16}$`) | 60 / min | Capability slug |
| `/api/v1/qr/generate` | `POST` | Server-assisted QR DataURL generation | `text` (max 2048 chars) | 60 / min | Public |
| `/api/v1/qr/save` | `POST` | Save QR PNG for 96h download link | Multipart `imageBytes` or `file` (PNG, max 5MB) | 30 / min | Public |
| `/api/v1/qr/download/:code` | `GET` | Download saved QR PNG | `code` | 60 / min | Capability code |
| `/api/v1/chat/:id/join` | `POST` | Join ephemeral chat room | `peerId`, `userName` (sanitized, max 32 chars) | 30 / min | Room code capability |
| `/api/v1/chat/:id/leave` | `POST` | Leave ephemeral chat room | `peerId` | 60 / min | Room code capability |
| `/api/v1/chat/:id/message` | `POST` | Persist ephemeral room message (max 200) | `id`, `type`, `content` / `ciphertext`, `from`, `userName` | 120 / min | Room code capability |
| `/api/v1/chat/action` | `POST` | Delete or react to message in room | `action` (`delete_message` \| `react`), `roomCode`, `payload` | 60 / min | Room code capability |
| `/api/v1/chat/:id` | `GET` | Fetch room history & active members | `id` | 60 / min | Room code capability |
| `/api/v1/burner-mail/create` | `POST` | Provision disposable inbox | None | 15 / min | Public (returns `sessionRef` capability) |
| `/api/v1/burner-mail/:sessionRef/inbox` | `GET` | List messages for disposable inbox | `sessionRef` | 60 / min | `sessionRef` capability token |
| `/api/v1/burner-mail/:sessionRef/message/:id` | `GET` | Read sanitized message detail | `sessionRef`, `id` | 60 / min | `sessionRef` capability token |
| `/api/v1/voice/save` & `/:code` | `POST`/`GET` | Upload/stream 96h voice memo | Audio WebM/Ogg (max 50MB) | 20 / hour | Capability code |
| `/api/v1/screenrec/save` & `/:code` | `POST`/`GET` | Upload/stream 96h screen recording | Video WebM/MP4 (max 100MB) | 20 / hour | Capability code |
| `/api/v1/portfolio/save` & `/:code` | `POST`/`GET` | Publish/view 96h static HTML site | `htmlString` (max 1MB, served with strict sandbox CSP) | 20 / hour | Capability code |
| `/api/v1/whiteboard/:code/export` | `POST` | Export whiteboard PNG | PNG image (max 10MB) | 30 / min | Capability code |
| `/api/v1/convert/save` & `/download/:code` | `POST`/`GET` | Optional 96h share link for converted file | File (max 50MB) | 30 / hour | Capability code |
| `/api/v1/social` | `POST` | Preview or proxy public media URL | `url` (SSRF-validated), `action` (`preview` \| `download`), `format` | 20 / min | Public |
| `/api/v1/log`, `/api/v1/error` | `POST` | Legacy telemetry endpoints (now **NO-OP** privacy sink) | Ignored/dropped by default to protect user privacy | 60 / min | No-op 200 OK |

---

## 2. Socket.IO Events (`app/server/index.js`)

All Socket.IO events validate room membership (`socket.rooms.has(roomId)`) and sanitize room IDs (`^[A-Za-z0-9_-]{3,64}$`) and payload sizes before broadcasting:

- `join_room (roomId)` — Validates room ID format and joins Socket.IO room.
- `send_message ({ roomId, message })` — Verifies sender is in `roomId`, broadcasts `receive_message`.
- `typing / stop_typing ({ roomId, userName })` — Broadcasts typing state to room peers only.
- `seen_message / delete_message / react_message ({ roomId, ... })` — Scoped strictly to `roomId`.
- `whiteboard_update / whiteboard_clear / cursor_move ({ roomId, state })` — Verifies room membership and caps state payload size (`<= 2MB`).
- `offer / answer / ice-candidate ({ roomId, ... })` — WebRTC signaling scoped strictly to `roomId`.
