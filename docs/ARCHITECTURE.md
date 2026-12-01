# w8n System Architecture

**Primary Domain:** `https://w8n.pw`  
**Owner:** Phireox Technologies Pvt Ltd  

---

## 1. High-Level Topology

```
[ Browser Client (WebCrypto AES-256-GCM + W8NZ Gzip) ]
                        │
                        ▼  HTTPS (TLS 1.3; URL #fragment stays in browser)
        [ Cloudflare Edge DNS / WAF / Turnstile ]
                        │
                        ▼
        [ Caddy 2 Reverse Proxy (Zero-IP-Log Policy) ]
                        │
                        ▼
[ w8n Node.js + Express + Socket.IO Server (Port 3000) ]
        ├── Metadata Store: SQLite WAL (or PostgreSQL via postgresAdapter)
        └── Binary Blobs:   FilesystemBlobStore 0x00 Reaper (or OCI Object Storage)
```

## 2. Three Explicit Data-Flow Classes

1. **Client-Side Encrypted Utilities (`Ghost Note`, `Warp Share` default mode, `Text Drop` encrypted mode, `Secret Chat`):**
   - Plaintext is compressed in browser RAM using the `W8NZ` Gzip envelope (`0x57 0x38 0x4E 0x5A 0x01`) when compression reduces size.
   - Encrypted in browser RAM via `window.crypto.subtle` (`AES-256-GCM` with 96-bit random IV; or `PBKDF2-SHA256` 100,000 iterations for Secret Chat).
   - For link-based tools, the 256-bit key is placed in the URL `#fragment`, which is never transmitted over HTTP.
   - The server enforces `hasZeroKnowledgeViolation()` (`app/server/routes/ghost-note.ts`) to reject any request body that accidentally includes `key`, `secret`, `passphrase`, or `plaintext`.

2. **Local Browser Studio Utilities (`Key Gen`, `QR Maker`, `File Converter`, `Portfolio Maker`):**
   - Execute 100% inside the browser tab using WebCrypto CSPRNG, HTML5 Canvas, jsPDF, PDF.js, and sanitized HTML builders.
   - Make zero network requests to `/api/*` during execution.

3. **Transport-Encrypted Server Utilities (`Burner Mail`, `Trim Link`, `Whiteboard`, `Voice Memo`, `Screen Rec`, `Secure Meet` signaling):**
   - Protected by TLS in transit and explicit per-tool badges (`Not E2EE (Plaintext)`, `SSRF Hardened`, `Live Canvas`, `Local + 96h Share`, `WebRTC P2P`).
   - Governed by the 60-second background expiration reaper (maximum 96-hour TTL).
