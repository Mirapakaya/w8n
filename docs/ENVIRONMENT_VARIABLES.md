# Environment Variables Reference

**Product:** w8n (`https://w8n.pw`)  
**Owner:** Phireox Technologies Pvt Ltd  

Validated at server boot by `app/server/config/env.ts` using Zod.

| Variable | Required in Prod | Default | Description |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | Yes | `development` | `development`, `production`, or `test`. |
| `PORT` | No | `3000` | HTTP server listen port. |
| `PUBLIC_DOMAIN` | No | `w8n.pw` | Canonical public hostname used in CSP and metadata. |
| `STORAGE_DRIVER` | No | `sqlite` | `sqlite` (WAL + filesystem blobs) or `memory`. |
| `SQLITE_DB_PATH` | No | `./data/w8n.sqlite` | Path to SQLite WAL database file. |
| `BLOB_STORAGE_DIR` | No | `./data/blobs` | Directory for binary blobs (`FilesystemBlobStore`). |
| `MAX_STORAGE_BYTES` | No | `10737418240` (10 GB) | Total ephemeral blob quota before 85% high-water-mark eviction. |
| `MAX_UPLOAD_BYTES` | No | `26214400` (25 MB) | Maximum per-file upload size for Warp Share & Screen Rec. |
| `DEFAULT_EXPIRY_HOURS` | No | `96` | Maximum Time-To-Live in hours (1–96). |
| `HMAC_RATE_LIMIT_SECRET` | **Yes** (`>=32` chars) | Ephemeral CSPRNG in dev | Secret key for zero-IP-persistence HMAC rate-limit buckets. |
| `TURNSTILE_ENABLED` | No | `false` | Enables Cloudflare Turnstile verification on create actions. |
| `TURNSTILE_SITE_KEY` | When Turnstile on | `""` | Public Cloudflare Turnstile site key. |
| `TURNSTILE_SECRET_KEY` | When Turnstile on | `""` | Server-side Cloudflare Turnstile verification secret. |
| `DATABASE_URL` | Optional | `""` | Optional PostgreSQL connection string for multi-node profile. |
| `OCI_NAMESPACE` / `OCI_BUCKET_NAME` | Optional | `""` | Optional OCI Object Storage private bucket settings. |
