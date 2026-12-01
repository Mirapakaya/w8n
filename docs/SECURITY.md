# Security Architecture & Threat Model

**Product:** w8n (`https://w8n.pw`)  
**Owner:** Phireox Technologies Pvt Ltd  

---

## 1. Per-Tool Security & Encryption Matrix

| Tool | Route | Cryptographic Boundary | What the Server Receives |
| :--- | :--- | :--- | :--- |
| **Ghost Note** | `/notes`, `/g/:id` | Client-side W8NZ Gzip + WebCrypto `AES-256-GCM` (`#fragment` key) | Ciphertext, 96-bit IV, read limit, SHA-256 burnToken hash |
| **Warp Share** | `/files`, `/d/:code` | Client-side `AES-256-GCM` (`#fragment` key, default) + `SHA-256` digest | Encrypted file stream, IV, filename, SHA-256 digest |
| **Text Drop** | `/paste`, `/n/:id` | Client-side `AES-256-GCM` (`#fragment` key) or user-selected plaintext | Ciphertext + IV (or snippet text) |
| **Secret Chat** | `/chat` | Client-side `PBKDF2-SHA256` (100,000 iterations) + `AES-256-GCM` | In-memory Socket.IO ciphertext packets |
| **Key Gen / QR / Converter / Portfolio** | `/passwords`, `/qr`, `/convert`, `/portfolio` | 100% Local Browser Execution | Zero network requests during tool execution |
| **Secure Meet** | `/meet` | WebRTC P2P `DTLS-SRTP` media streams | Same-origin room signaling handshake only |
| **Trim Link** | `/links`, `/l/:slug` | Transport TLS + SSRF IPv4/IPv6 validation | Target destination URL |
| **Whiteboard / Voice / Screen** | `/board`, `/voice`, `/screen` | Local capture + optional TLS server blob share | Canvas JSON or WebM blob (only if user clicks Share) |
| **Burner Mail** | `/mail` | **Not E2EE (Plaintext)** — explicitly badged in UI | Plaintext inbound or simulated test email |

## 2. Server-Side Defense-in-Depth Controls

1. **Reject-on-Key-Leak Guard (`hasZeroKnowledgeViolation`):** Rejects any request payload to encrypted routes containing `key`, `secret`, `secretKey`, `passphrase`, `password`, or `plaintext`.
2. **Per-Request CSP Nonces (`app/server/middleware/security.ts`):** Generates a 128-bit cryptographic nonce per HTTP request and injects it into `<script nonce="...">` tags with `default-src 'none'`.
3. **SSRF Protection (`isPrivateOrReservedIp` / `isSafeUrlSyntax`):** Blocks loopback, RFC 1918 private networks, link-local (`169.254.169.254`), CGNAT, and IPv6-mapped private addresses.
4. **Zero-IP-Persistence Rate Limiting (`EphemeralHmacRateLimiter`):** Hashes client IPs with a rotating server HMAC secret and time window so raw visitor IPs are never written to disk or database tables.
