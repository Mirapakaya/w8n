-- =============================================================================
-- w8n (https://w8n.pw) — Relational PostgreSQL Schema Migration 001
-- Owner: Phireox Technologies Pvt Ltd
-- Purpose: Production PostgreSQL schema for multi-node or managed DB deployments
--          (compatible with the EphemeralStore & BlobStore repository adapters).
-- =============================================================================

CREATE TABLE IF NOT EXISTS w8n_kv_store (
  namespace VARCHAR(64) NOT NULL,
  item_key VARCHAR(128) NOT NULL,
  payload_json JSONB NOT NULL,
  created_at_ms BIGINT NOT NULL,
  expires_at_ms BIGINT NOT NULL,
  PRIMARY KEY (namespace, item_key)
);

CREATE INDEX IF NOT EXISTS idx_w8n_kv_expires
  ON w8n_kv_store (expires_at_ms);

CREATE TABLE IF NOT EXISTS w8n_ghost_notes (
  code VARCHAR(32) PRIMARY KEY,
  ciphertext TEXT NOT NULL,
  iv VARCHAR(128) NOT NULL,
  burn_after_read BOOLEAN NOT NULL DEFAULT TRUE,
  reads_count INTEGER NOT NULL DEFAULT 0,
  max_reads INTEGER NOT NULL DEFAULT 1,
  burn_token_hash CHAR(64) NOT NULL,
  created_at_ms BIGINT NOT NULL,
  expires_at_ms BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_w8n_ghost_notes_expires
  ON w8n_ghost_notes (expires_at_ms);

CREATE TABLE IF NOT EXISTS w8n_blob_objects (
  blob_key VARCHAR(160) PRIMARY KEY,
  namespace VARCHAR(64) NOT NULL,
  storage_backend VARCHAR(32) NOT NULL DEFAULT 'filesystem', -- 'filesystem' | 'oci_object_storage'
  object_uri TEXT NOT NULL,
  mime_type VARCHAR(128) NOT NULL DEFAULT 'application/octet-stream',
  byte_size BIGINT NOT NULL,
  sha256_hex CHAR(64),
  encrypted BOOLEAN NOT NULL DEFAULT TRUE,
  iv VARCHAR(128),
  created_at_ms BIGINT NOT NULL,
  expires_at_ms BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_w8n_blob_objects_expires
  ON w8n_blob_objects (expires_at_ms);

CREATE TABLE IF NOT EXISTS w8n_short_links (
  code VARCHAR(32) PRIMARY KEY,
  target_url TEXT NOT NULL,
  burn_token_hash CHAR(64) NOT NULL,
  created_at_ms BIGINT NOT NULL,
  expires_at_ms BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_w8n_short_links_expires
  ON w8n_short_links (expires_at_ms);
