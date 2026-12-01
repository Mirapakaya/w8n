# w8n REST & WebSocket API Reference

**Base Origin:** `https://w8n.pw` (same-origin `/api/v1/*` and `/api/*`)  
**Machine-Readable OpenAPI 3.1 Spec:** `GET /api/openapi.json`  
**Owner:** Phireox Technologies Pvt Ltd  

---

## 1. System & Health Endpoints

### `GET /api/v1/health` (also `/healthz`, `/api/health`)
Returns server process health, RSS/heap usage, and ephemeral blob quota consumption.

### `GET /api/v1/config`
Returns public runtime limits (`maxUploadBytes`, `maxStorageBytes`, `defaultExpiryHours`, `turnstileEnabled`).

### `GET /api/openapi.json`
Returns the OpenAPI 3.1 JSON contract for all public endpoints.

---

## 2. Ghost Note (`#fragment` Encrypted Notes)

- **`POST /api/v1/ghost/create`**
  - Body: `{ ciphertext: string, iv: string, burnAfterRead?: boolean, maxReads?: number, ttlHours?: number }`
  - Reject-on-key-leak guard: returns `400 Bad Request` if body includes `key`, `secret`, `passphrase`, `password`, or `plaintext`.
  - Response `201`: `{ code: string, burnToken: string, expiresAt: number }`
- **`GET /api/v1/ghost/peek/:code`**
  - Inspects `readsLeft` and `expiresAt` without incrementing the read counter.
- **`POST /api/v1/ghost/read/:code`**
  - Atomically increments `reads`, deletes record if `burnAfterRead` or `reads >= maxReads`, and returns `{ ciphertext, iv, burned }`.
- **`POST /api/v1/ghost/burn/:code`**
  - Immediately deletes the record when presented with a valid `burnToken`.

---

## 3. Warp Share (Encrypted File Transfer)

- **`POST /api/v1/share/upload`**
  - `multipart/form-data` (`file`, `encrypted`, `iv`, `sha256`, `originalName`)
  - Response `201`: `{ code: string, downloadUrl: string, expiresAt: number }`
- **`GET /api/v1/share/info/:code`**
  - Returns file size, MIME type, SHA-256 digest, and encryption flags for a 6-digit pickup code.
- **`GET /api/v1/share/download/:code`**
  - Streams the raw or encrypted binary blob with RFC 5987 sanitized `Content-Disposition`.

---

## 4. Text Drop, Trim Link, Burner Mail & Media Blobs

- **`POST /api/v1/drop`** & **`GET /api/v1/drop/:code`** — Create and retrieve encrypted or plaintext code snippets.
- **`POST /api/v1/link`** & **`GET /l/:slug`** — Create and resolve SSRF-hardened short links.
- **`POST /api/v1/mail/generate`**, **`GET /api/v1/mail/inbox`**, **`POST /api/v1/mail/simulate`** — Disposable inbox session and OTP test simulator.
- **`POST /api/v1/voice/upload`** & **`GET /api/v1/voice/play/:code`** — Ephemeral audio memo storage (15 MB cap).
- **`POST /api/v1/screen/upload`** & **`GET /api/v1/screen/watch/:code`** — Ephemeral screen recording storage (25 MB cap).
