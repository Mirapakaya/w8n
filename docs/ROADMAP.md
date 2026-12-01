# W8N — 3-Year Product & Engineering Roadmap (2026–2029)

**Primary Domain:** `https://w8n.pw`  
**Owner:** Phireox Technologies Pvt Ltd  

---

## Horizon Summary (Now / Next / Later)

- **Now (2026 Q4 – 2027 Q1):** Production stabilization on Oracle Cloud + Cloudflare, complete client-side WebCrypto AES-256-GCM + W8NZ Gzip pipeline, mobile-first dark UI (`#0D0E10` / `#15171A` / `#E54858`), factual legal/privacy governance, and zero-IP-persistence abuse protection.
- **Next (2027 Q2 – 2027 Q4):** Chunked streaming encryption for large Warp Share transfers via OCI Object Storage pre-authenticated requests, custominbound MX worker integration for Burner Mail, and WebAuthn/Passkey optional workspace vaults.
- **Later (2028 Q1 – 2029 Q4):** Self-hosted enterprise team appliances, CLI & GitHub Action integrations for encrypted secret handoff, and multi-region OCI read/relay nodes.

---

## Detailed Quarterly Roadmap

### Year 1 (2026 Q4 – 2027 Q3): Core Reliability, Storage & Mobile Polish

| Quarter | Initiative | User / Business Reason | Dependencies | Primary Risk | Measurable Success Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **2026 Q4** | **Phase 0–8 Production Baseline (`v2.0`)** | Deliver a trustworthy, fast, dark-first utility suite on `https://w8n.pw` with accurate security disclosures. | Node 24, SQLite WAL, Cloudflare DNS | Memory exhaustion on micro-VMs | 100% unit/E2E tests passing; RSS `< 384 MB`; `0` console errors across `390×844` and `1440×900`. |
| **2027 Q1** | **OCI Object Storage Direct Chunked Streams** | Raise Warp Share upload limits from 25 MB to 250 MB without buffering in Node.js heap. | `postgresAdapter.ts`, OCI Object Storage bucket | Multipart abort cleanup | Upload 250 MB encrypted stream with server RSS delta `< 35 MB`. |
| **2027 Q2** | **Cloudflare Email Routing Worker for Burner Mail** | Allow optional real inbound MX reception on dedicated disposable subdomains alongside the local OTP simulator. | Cloudflare Email Routing + Webhook HMAC | Inbound spam floods | `< 2s` inbound webhook delivery latency; strict 64 KB MIME sanitization. |
| **2027 Q3** | **PWA Offline Capability for Local Studio Tools** | Enable Key Gen, QR Maker, File Converter, and Portfolio Maker to work offline after first visit. | Service Worker asset manifest | Stale cache after deploy | 100% offline execution for local tools verified in Playwright offline mode. |

### Year 2 (2027 Q4 – 2028 Q3): Developer Workflows & Optional Passkey Workspaces

| Quarter | Initiative | User / Business Reason | Dependencies | Primary Risk | Measurable Success Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **2027 Q4** | **`@w8n/cli` Terminal Client** | Let developers pipe logs and secrets directly into Ghost Note and Text Drop from their terminal with local WebCrypto encryption. | `/api/openapi.json` v1 contract | Key leakage in shell history | `npx @w8n/cli note` encrypts locally and outputs `#fragment` URL with 0 plaintext sent. |
| **2028 Q1** | **Optional Passkey / WebAuthn Quota Tiers** | Allow power users and teams at Phireox Technologies Pvt Ltd to manage higher TTL/size quotas without passwords or email tracking. | WebAuthn FIDO2 + PostgreSQL schema | Browser credential sync | Passkey registration and quota upgrade in `< 5s` with zero email collection. |
| **2028 Q2** | **TURN Relay Integration for Secure Meet** | Improve WebRTC connectivity across symmetric NATs and corporate firewalls. | `coturn` on OCI Ampere A1 | Relay bandwidth abuse | Ephemeral HMAC TURN credentials valid for 15 minutes; `> 98%` P2P/TURN connect rate. |
| **2028 Q3** | **Collaborative Encrypted Whiteboard** | Add client-side room key derivation (`PBKDF2-SHA256`) to Whiteboard stroke synchronization. | Socket.IO binary frame batching | Canvas stroke latency | 60fps drawing sync with server receiving only encrypted stroke deltas. |

### Year 3 (2028 Q4 – 2029 Q4): Multi-Region Resilience & Enterprise Self-Hosting

| Quarter | Initiative | User / Business Reason | Dependencies | Primary Risk | Measurable Success Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **2028 Q4** | **Helm & Docker Appliance Packaging** | Enable one-command self-hosting for security-conscious teams. | Multi-arch (`arm64` / `amd64`) OCI image | Configuration drift | Verified 1-command deploy with automated smoke test in `< 3 minutes`. |
| **2029 Q1–Q2** | **Multi-Region Edge Metadata Routing** | Reduce latency for global recipients opening Ghost Notes and Warp Share codes. | PostgreSQL read replicas + OCI regions | Cross-region burn race conditions | Single-burn atomicity preserved under concurrent cross-region reads (`0` double-reads). |
| **2029 Q3–Q4** | **Automated Compliance & Attestation Portal** | Provide live reproducible build hashes and SBOM verification for enterprise auditors. | `sbom.spdx.json` + GitHub Actions provenance | Supply-chain dependency churn | 100% reproducible Docker digest matching signed GitHub release attestation. |
