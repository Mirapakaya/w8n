# Database & Object Storage Architecture

**Product:** w8n (`https://w8n.pw`)  
**Owner:** Phireox Technologies Pvt Ltd  

---

## 1. Dual-Profile Storage Architecture

w8n decouples metadata storage from binary blob storage through typed repository contracts (`app/server/store/sqliteStore.ts`, `app/server/store/blobStore.ts`, and `app/server/store/postgresAdapter.ts`):

1. **Single-Node Micro-VM Profile (Default on OCI Always Free):**
   - **Metadata:** Embedded SQLite in `WAL` (Write-Ahead Logging) mode with `synchronous = NORMAL` and bounded `cache_size = -12000` (~12 MB page cache).
   - **Binary Blobs:** `FilesystemBlobStore` storing raw binary buffers outside SQLite with a `.meta.json` TTL sidecar, 85% high-water-mark eviction, and `0x00` byte overwrite before `fs.unlinkSync()`.
2. **Managed Cloud / Multi-Node Profile (`DATABASE_URL` + OCI Object Storage):**
   - **Metadata:** PostgreSQL schema defined in `app/server/db/migrations/001_initial_schema.sql` (`w8n_kv_store`, `w8n_ghost_notes`, `w8n_blob_objects`, `w8n_short_links`).
   - **Binary Blobs:** Private OCI Object Storage bucket using HMAC-signed download descriptors (`createSignedObjectDescriptor` / `verifySignedObjectDescriptor` in `app/server/store/postgresAdapter.ts`).

## 2. Applying PostgreSQL Migrations

When running against a managed or dedicated PostgreSQL instance:
```bash
psql "$DATABASE_URL" -f app/server/db/migrations/001_initial_schema.sql
```

## 3. Expiration Reaper & Quota Enforcement

- Every stored entity carries an integer millisecond `expires_at_ms` timestamp (maximum 96 hours).
- A background interval in `app/server/index.ts` executes `store.sweep()` every 60 seconds to purge expired metadata rows and binary blobs.
