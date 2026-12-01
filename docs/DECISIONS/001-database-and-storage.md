# ADR 001: Dual-Profile Database & Blob Storage Architecture

- **Status:** Accepted (December 2026)
- **Owner:** Phireox Technologies Pvt Ltd

## Context
w8n must run reliably inside a bounded 5–10% slice of an Oracle Cloud Always Free compute allocation while also supporting scale-out to PostgreSQL and OCI Object Storage when deployed in multi-node environments.

## Decision
1. Separate structured metadata (`SqliteStore` / PostgreSQL schema in `app/server/db/migrations/001_initial_schema.sql`) from binary blobs (`FilesystemBlobStore` / OCI Object Storage adapter in `app/server/store/postgresAdapter.ts`).
2. Never serialize multi-megabyte binary buffers (Warp Share files, Voice Memos, Screen Recordings) into JSON strings inside SQLite rows.
3. Enforce a 60-second background expiration reaper and an 85% high-water-mark quota eviction governor.

## Consequences
- Server V8 heap usage remains predictable and bounded under concurrent uploads.
- Local binary files are zero-filled (`0x00`) before filesystem unlinking.
