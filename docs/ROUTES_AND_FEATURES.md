# Routes & Feature Inventory

**Primary Domain:** `https://w8n.pw`  
**Owner:** Phireox Technologies Pvt Ltd  

---

## 1. Application & Utility Routes

| Route(s) | Tool / View | Execution & Security Mode | Retention / TTL |
| :--- | :--- | :--- | :--- |
| `/` | Public Overview & Quick Launcher | Static + Quick Input Staging | N/A |
| `/app`, `/tools`, `/services`, `/app/home`, `/app/services` | Tools Hub & Directory | Client SPA Navigation | N/A |
| `/activity`, `/alerts`, `/benchmarks` | Hub Sub-Views (Session, Posture, Benchmarks) | Client SPA Inspection | N/A |
| `/notes`, `/g/:id`, `/ghost/:id` | **Ghost Note** | Client-side W8NZ Gzip + AES-256-GCM (`#fragment` key) | Burn-on-read or ≤ 96h |
| `/files`, `/d/:code` | **Warp Share** | Client-side AES-256-GCM (`#fragment` key) + SHA-256 digest | ≤ 96h + 85% quota eviction |
| `/paste`, `/paste/:id`, `/n/:id` | **Text Drop** | Client-side AES-256-GCM (`#fragment` key) or Plaintext | Burn-on-read or ≤ 96h |
| `/chat`, `/chat/:roomId` | **Secret Chat** | Browser PBKDF2-SHA256 (100k) + AES-256-GCM over Socket.IO | RAM-only (optional 24h encrypted archive) |
| `/mail` | **Burner Mail** | Plaintext disposable inbox + local OTP simulator (`Not E2EE`) | ≤ 24h |
| `/links`, `/l/:slug`, `/s/:slug` | **Trim Link** | First-party redirect with RFC 1918/IPv6 SSRF validation | ≤ 96h |
| `/passwords` | **Key Gen** | 100% Local Browser WebCrypto CSPRNG | 0s (Local RAM) |
| `/qr` | **QR Maker** | 100% Local Browser HTML5 Canvas / SVG | 0s (Local RAM) |
| `/meet`, `/meet/:roomId` | **Secure Meet** | WebRTC P2P DTLS-SRTP media + same-origin signaling | 0s (Live P2P) |
| `/board` | **Whiteboard** | Collaborative Socket.IO canvas + local PNG export | ≤ 96h snapshot |
| `/convert` | **File Converter** | 100% Local Browser Image/PDF/JSON/CSV conversion | 0s (Local RAM) |
| `/voice` | **Voice Memo** | Local MediaRecorder WebM + optional 15 MB temporary share | Local or ≤ 96h |
| `/screen` | **Screen Rec** | Local `getDisplayMedia` WebM + optional 25 MB temporary share | Local or ≤ 96h |
| `/portfolio` | **Portfolio Maker** | 100% Local Browser HTML/JSON portfolio builder (XSS-escaped) | 0s (Local RAM) |
| `/social` | **Social Notice** | Deprecation & platform ToS compliance notice with local alternatives | Static Notice |
| `/more`, `/settings` | **Settings & Audit** | Live WebCrypto self-test, localStorage inspector & wipe | Local Browser |

## 2. Legal, Privacy & Governance Routes

| Route | Document |
| :--- | :--- |
| `/privacy` | Privacy Policy (browser-encrypted vs. server-stored vs. local tools) |
| `/terms` | Terms of Service (**Phireox Technologies Pvt Ltd**) |
| `/acceptable-use` | Acceptable Use Policy & abuse takedown criteria |
| `/cookies` | Cookie & Local Storage Policy (`w8n_theme`, `w8n_ghost_draft`) |
| `/retention` | Data Retention & 96-Hour Reaper Schedule |
| `/security` | Security Overview & Responsible Disclosure (`/.well-known/security.txt`) |
| `/subprocessors` | Infrastructure & Subprocessors (Cloudflare, Oracle Cloud) |
| `/contact` | Contact, Support & Abuse Takedown Reporting |
| `/about` | About `w8n` (`"watermelon"` numeronym) & Phireox Technologies Pvt Ltd |
