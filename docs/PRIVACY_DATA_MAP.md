# Privacy Data Map & Pre-Publication Legal Checklist

**Product:** w8n (`https://w8n.pw`)  
**Company / Data Controller:** **Phireox Technologies Pvt Ltd**  

---

## 1. Data Map by Storage Location

| Location | Data Stored | Purpose | Retention |
| :--- | :--- | :--- | :--- |
| **Browser `localStorage`** | `w8n_theme` (`"dark"` \| `"light"`) | Remembers user UI theme preference | Until cleared by user in `/more` |
| **Browser `sessionStorage`** | `w8n_ghost_draft` | Passes draft text from home quick-input to `/notes` | Cleared immediately when `/notes` mounts |
| **Server SQLite / Postgres** | Ephemeral item metadata (`code`, `iv`, `expiresAt`, `burnTokenHash`, short link target) | Serves active share links and enforces TTL | Immediate on burn-after-read or ≤ 96 hours |
| **Server Blob Store** | Encrypted or uploaded binary blobs (`Warp Share`, `Voice Memo`, `Screen Rec`) | Serves temporary file/media downloads | ≤ 96 hours (or earlier on 85% quota eviction) |
| **Server RAM** | Socket.IO room memberships & HMAC rate-limit counters | Live room relay and abuse prevention | Cleared on disconnect or 60-second window expiry |

---

## 2. Pre-Publication Statutory Checklist for Phireox Technologies Pvt Ltd

Before commercial launch or statutory regulatory filing (e.g., under India DPDP Act / IT Rules or GDPR), the designated legal administrator at **Phireox Technologies Pvt Ltd** must confirm and populate:

- [ ] **Registered Office Address:** Official physical address of Phireox Technologies Pvt Ltd.
- [ ] **Corporate Identification Number (CIN) / GSTIN:** Official registration numbers (where required on `/terms` or `/contact`).
- [ ] **Designated Grievance & Privacy Officer Email:** e.g., `privacy@w8n.pw` / `abuse@w8n.pw` with active MX routing.
