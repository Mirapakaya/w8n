# Data Flow, Privacy & Retention Matrix — w8n

## 1. Privacy Reset Summary

The legacy `KAC` application contained invasive covert tracking (`ForensicTracker.tsx`, `app/lib/logger.ts`, `app/server/utils/forensics.js`, `app/server/routes/logs.js`) that fingerprinted users' hardware (Canvas, AudioContext, WebGL GPU, Fonts, Battery) and sent their IP geolocation and clickstreams to a Telegram channel.

In **w8n**, **all covert tracking and fingerprinting has been permanently removed**:
- **Zero Fingerprinting**: No Canvas, AudioContext, WebGL, Font, or Battery API fingerprinting exists anywhere in the codebase.
- **Zero Third-Party GeoIP Lookups**: `ip-api.com`, `ipwho.is`, `ipapi.co`, and `freeipapi.com` have been completely removed.
- **Zero Telegram Storage or Logging**: No user actions, errors, files, or metadata are sent to Telegram.
- **Minimal Operational Logging**: Server logs record only `{ requestId, method, routeTemplate, status, latencyMs }` in standard output, never logging request bodies, query strings, IP addresses, or headers.

---

## 2. Data Classification & Retention Matrix

| Data Domain | Classification | Where Processed | Where Stored | Encryption Model | Retention / Deletion |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Key Gen Passwords** | Secret (Client-Only) | Browser memory (`window.crypto`) | Never stored on server | N/A (Local CSPRNG) | Cleared on page unload or regenerate |
| **QR Codes (Default)** | User Input (Client-Only) | Browser memory (`qrcode` canvas) | Never stored on server (unless user clicks "Create Share Link") | N/A (Local) | Cleared on page unload; 96h if shared |
| **File Converter (Local Modes)** | User Files (Client-Only) | Browser memory (Canvas / jsPDF / PDF.js) | Local Blob URL | N/A (Local) | Cleared on page unload |
| **Ghost Notes** | Zero-Knowledge Ciphertext | Encrypted in browser before POST | Repository (`ghost_note`) | **Client-Side AES-256-GCM** (256-bit key in `#fragment`, never sent to server) | Deleted immediately on 1st read (`burnAfterRead`) or after `maxReads` / 96h TTL |
| **Warp Share Files** | Ephemeral Blobs | Browser → Server Stream (`StorageAdapter`) | Local Persistent Volume or OCI Object Storage | Optional Client-Side AES-256-GCM + Server Storage | Auto-reaped after **96 hours** (`reaper.js`) |
| **Text Drop Pastes** | Ephemeral Text / Ciphertext | Browser → Server Repository | Repository (`text_drop`) | Optional Client-Side AES-256-GCM | Deleted on 1st read (`burnAfterRead`) or after **96 hours** |
| **Secret Chat Rooms** | Ephemeral Messages | Browser Peers (WebRTC / Socket.IO) | Repository (`chat_room`, capped at last 200 msgs) | Optional Client-Side Room Passphrase (PBKDF2-SHA256 + AES-256-GCM) | Per-message self-destruct timer (10s–5m) or **24h** room inactivity reaper |
| **Burner Mail** | Third-Party Relay | Browser → w8n Proxy → `api.mail.tm` | Local IndexedDB cache + ephemeral session token | HTTPS in transit; HTML sanitized via `xss` | 96h session expiry + 1-click local wipe |
| **Secure Meet** | Third-Party WebRTC | Browser → `meet.jit.si` (after explicit consent) | Room code in URL only | WebRTC DTLS-SRTP | Ephemeral session |
| **User Preferences** | Local Settings | Browser `localStorage` | `w8n_theme` (`dark` \| `light`) | Plaintext preference | User-controlled via Privacy Center (`Delete Everything`) |
