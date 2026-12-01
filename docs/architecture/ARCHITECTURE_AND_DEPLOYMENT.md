# Oracle Cloud Infrastructure (OCI), Cloudflare Edge, CI/CD & Multi-Year Roadmap — w8n

---

## 1. Threat Model & Genuine Web E2EE Boundaries (`docs/architecture/THREAT_MODEL.md`)

### A. What w8n Client-Side E2EE Protects Against
- **Passive Network Observers & Storage Providers**: For **Ghost Note**, **Warp Share (E2EE mode)**, **Text Drop (E2EE mode)**, and **Secret Chat (Room Passphrase E2EE mode)**, encryption and decryption occur inside the user's browser via the native WebCrypto API (`AES-GCM` 256-bit with 96-bit CSPRNG IVs, and `PBKDF2-SHA256` 100,000 iterations for chat room passphrases).
- **Zero-Knowledge URL Fragment Delivery**: Shareable secret links place the base64url-encoded 256-bit key after the `#` hash (`https://W8N_DOMAIN/g/CODE#key`). Per RFC 3986, browsers never transmit the URL fragment to the HTTP server or in `Referer` headers.
- **Database or Object Storage Compromise**: An attacker or subpoena obtaining a dump of PostgreSQL or OCI Object Storage blobs obtains only authenticated ciphertext and expiry timestamps.

### B. Explicit Limitations of Browser-Delivered Web E2EE (Honest Claims)
- **Origin / Delivery Trust**: Any web application served over HTTPS relies on the integrity of the JavaScript served by the origin (`W8N_DOMAIN`) and Cloudflare edge. If an attacker compromises the hosting origin or TLS termination layer and replaces the served JavaScript bundle, they could capture plaintext in the browser. For maximum assurance, power users can verify the open-source build hash or run the Docker image locally.
- **Disclosed Third-Party Processors**:
  - **Burner Mail** uses the external `api.mail.tm` disposable mail relay (inbound internet email is SMTP and is not end-to-end encrypted).
  - **Secure Meet** embeds Jitsi Meet WebRTC (`meet.jit.si`) only after explicit pre-join user consent.
  - **Media Extractor** proxies public streams via Cobalt instances without storing user data.

---

## 2. Oracle Cloud Infrastructure (OCI) Deployment & Cost Sheet (`docs/deployment/OCI_DEPLOYMENT.md`)

### A. Architecture on OCI (`Google AI Studio → GitHub → Oracle Cloud`)
1. **Compute**: 1× OCI Compute VM (`VM.Standard.A1.Flex` Ampere ARM64 — up to 4 OCPUs, 24 GB RAM eligible under OCI Always Free tier, subject to current regional capacity and official Oracle Cloud Always Free terms) running Ubuntu 24.04 LTS + Docker Compose.
2. **Reverse Proxy**: Caddy 2 container terminating origin TLS (Cloudflare Origin CA certificate or Let's Encrypt) and proxying `/` and `/api/v1/*` + `/socket.io/*` to the `w8n-app` container on port `3000`.
3. **Database**: PostgreSQL 16 container backed by an OCI Block Volume (`/var/lib/postgresql/data`) with automated daily `pg_dump` encrypted backups and 60-second expiry reaper worker.
4. **Blob Storage**: Persistent Block Volume mounted at `/app/data/storage` (0 extra cost within Always Free 200 GB Block Volume quota), or OCI Object Storage via S3-compatible API (`STORAGE_PROVIDER=oci_object_storage`, 20 GB Always Free tier eligibility).

### B. OCI & Cloudflare Cost Sheet (Requires Owner Verification Against Current Regional Pricing)

| Resource | Baseline (Always Free Eligible*) | Growth Tier (Paid Estimate) | Cost Trigger / Approval Gate |
| :--- | :--- | :--- | :--- |
| **OCI Compute** | `VM.Standard.A1.Flex` (2–4 OCPU, 12–24 GB RAM) — **$0/mo*** | `VM.Standard.E4.Flex` or additional A1 nodes (~$15–$35/mo) | Sustained CPU > 70% or > 500 concurrent WebSocket rooms |
| **OCI Block Volume** | 100 GB Boot + Data Block Volume (within 200 GB Free limit) — **$0/mo*** | Additional Block Volume storage (~$0.0255/GB/mo) | Active 96h ephemeral file pool > 80 GB |
| **OCI Object Storage** | 20 GB Standard Object Storage + 50k API requests — **$0/mo*** | ~$0.0255/GB/mo beyond 20 GB | Large file share archive volume |
| **OCI Outbound Bandwidth** | Up to 10 TB/month egress — **$0/mo*** | ~$0.0085/GB beyond 10 TB | High-volume video/file download traffic |
| **Cloudflare DNS & Edge** | Free Plan (Anycast DNS, Universal SSL, basic WAF/DDoS) — **$0/mo** | Pro Plan ($20/mo) if advanced WAF rules needed | Commercial SLA or custom WAF rules |

*\*Note: Always verify current Always Free eligibility, home-region availability, and quotas in the official Oracle Cloud Console before provisioning. Never provision paid shapes without explicit owner approval.*

---

## 3. Cloudflare Domain, DNS, TLS & Edge Runbook (`docs/deployment/CLOUDFLARE.md`)

Use placeholder `W8N_DOMAIN` until owner supplies the production domain:

1. **Onboarding & DNS**:
   - Add `W8N_DOMAIN` to Cloudflare and delegate nameservers at your registrar.
   - Create `A` record for `@` (`W8N_DOMAIN`) and `www` pointing to `<OCI_PUBLIC_IPV4>` with Proxy status **Proxied (Orange Cloud)**.
2. **TLS/SSL Configuration**:
   - Set SSL/TLS encryption mode to **Full (strict)**.
   - Generate a **Cloudflare Origin CA Certificate** (15-year validity, or use Caddy ACME Let's Encrypt) and install on the OCI Caddy reverse proxy.
   - Enable **Always Use HTTPS** and **Automatic HTTPS Rewrites**. Enable **HSTS** (`max-age=15552000; includeSubDomains`) only after verifying HTTPS works without warnings.
3. **WebSockets & Cache Rules**:
   - Enable **WebSockets** in Cloudflare Network settings (required for `/socket.io/` used by Secret Chat and Whiteboard).
   - **Cache Rule 1 (Bypass API & Ephemeral Links)**: If path starts with `/api/`, `/socket.io/`, `/g/`, `/ghost/`, `/d/`, `/l/`, `/s/`, `/n/`, or `/paste/`, set **Cache Eligibility: Bypass Cache**. Never cache E2EE notes, burn-after-read pastes, or ephemeral downloads at the edge.
   - **Cache Rule 2 (Immutable Static Assets)**: If path starts with `/assets/`, cache eligible with Edge TTL 30 days.
4. **Origin Firewall Alignment (OCI Security List)**:
   - Restrict ingress on ports `80` and `443` in your OCI VCN Security List / NSG exclusively to official Cloudflare IPv4/IPv6 CIDR ranges (`https://www.cloudflare.com/ips/`), preventing direct IP bypass of Cloudflare WAF.
   - Restrict SSH (`port 22`) strictly to your admin static IP or OCI Bastion service.
5. **Important Security Disclosure**:
   - When Cloudflare is proxied (Orange Cloud), Cloudflare terminates outer TLS at the edge and re-encrypts to the OCI origin. Cloudflare is **not** the E2EE layer—application-level client-side WebCrypto E2EE (`Ghost Note`, `Warp Share E2EE`, `Secret Chat E2EE`) protects payload confidentiality end-to-end across Cloudflare and OCI.

---

## 4. Multi-Year Product Roadmap (`docs/product/ROADMAP.md`)

- **Phase A — Foundation & Pre-Production (Completed in this Build)**:
  - Revoke & remove hardcoded Telegram tokens; eradicate covert fingerprinting (`logger.ts`, `forensics.js`); implement local/PostgreSQL `Repository` and `StorageAdapter`; fix Ghost Note zero-knowledge `#fragment` E2EE; add SSRF/XSS/Socket.IO protections; ship complete dark-first Blintzy-referenced `w8n` UI across all 16 routes; add unit & integration test suite.
- **Phase B — Launch & Stabilization (Months 1–3)**:
  - Provision OCI Always Free ARM64 instance + PostgreSQL 16 + Caddy via Docker Compose; onboard `W8N_DOMAIN` on Cloudflare Full (Strict) TLS; enable GitHub Actions CI/CD with automated secret scanning and `pg_dump` backup verification.
- **Phase C — Year 1 (Optional Accounts & Durable Encrypted Vaults)**:
  - Add optional zero-knowledge passkey/Argon2id accounts for users who want durable cross-device encrypted bookmarks, custom short-link domains, and longer retention tiers while keeping all core tools 100% anonymous by default.
- **Phase D — Year 2 & Year 3+ (Scale, Audits & Reproducible Builds)**:
  - Multi-instance Socket.IO with Redis ephemeral adapter (only when concurrent rooms exceed single-node budget), independent third-party cryptographic audit, signed client bundles / Subresource Integrity (SRI) manifests, and sustainable privacy-preserving Pro tiers.
