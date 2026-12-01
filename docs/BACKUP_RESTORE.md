# Backup, Restore & Ephemeral Expiry Policy

**Product:** w8n (`https://w8n.pw`)  
**Owner:** Phireox Technologies Pvt Ltd  

---

## 1. Ephemeral Data vs. Operational Configuration

By design, user-submitted ephemeral payloads on w8n (`Ghost Note`, `Warp Share`, `Text Drop`, `Burner Mail`, `Voice Memo`, `Screen Rec`) have a maximum lifetime of **96 hours** (or burn-on-read) and should **not** be archived into long-term off-site backups, as doing so would undermine user expectations of automatic expiration.

## 2. What Must Be Backed Up

1. **Application Configuration & Secrets:** `.env` (specifically `HMAC_RATE_LIMIT_SECRET`, Cloudflare Turnstile keys, and OCI Object Storage credentials).
2. **Infrastructure Definitions:** `deploy/oci/docker-compose.yml`, `deploy/oci/Caddyfile`, and TLS certificates in the `caddy_data` volume.
3. **Database Schema Migrations:** `app/server/db/migrations/001_initial_schema.sql`.

## 3. Disaster Recovery / Node Replacement Procedure

Because w8n is stateless aside from short-lived (≤ 96h) ephemeral payloads:
1. Provision a replacement Ubuntu 24.04 OCI instance.
2. Clone the repository and restore `.env`.
3. Run `docker compose -f deploy/oci/docker-compose.yml --env-file .env up -d --build`.
4. Update the Cloudflare `A`/`AAAA` DNS record for `w8n.pw` to point to the new OCI instance IP (recovery time objective: **< 10 minutes**).
