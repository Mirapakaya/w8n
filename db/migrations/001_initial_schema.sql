-- w8n (watermelon) — PostgreSQL Authoritative Schema Migration (001_initial_schema.sql)
-- Forward Migration: Creates core tables for ephemeral items, file metadata, chat rooms, short links, and expiry indexes.

BEGIN;

CREATE TABLE IF NOT EXISTS ephemeral_items (
    id VARCHAR(32) PRIMARY KEY,
    item_type VARCHAR(32) NOT NULL, -- 'ghost_note', 'text_drop', 'burner_mail', 'portfolio', 'qr_maker', 'voice_memo', 'screen_rec', 'whiteboard_export', 'converter'
    ciphertext_or_payload JSONB NOT NULL,
    iv VARCHAR(64),
    is_e2ee BOOLEAN NOT NULL DEFAULT FALSE,
    burn_after_read BOOLEAN NOT NULL DEFAULT FALSE,
    max_reads INTEGER NOT NULL DEFAULT 0,
    read_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ephemeral_items_type_expires ON ephemeral_items (item_type, expires_at);
CREATE INDEX IF NOT EXISTS idx_ephemeral_items_expires_at ON ephemeral_items (expires_at);

CREATE TABLE IF NOT EXISTS file_shares (
    code VARCHAR(32) PRIMARY KEY,
    is_e2ee BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS file_blobs (
    blob_id VARCHAR(64) PRIMARY KEY,
    share_code VARCHAR(32) NOT NULL REFERENCES file_shares(code) ON DELETE CASCADE,
    safe_filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(128) NOT NULL,
    byte_size BIGINT NOT NULL,
    sha256_checksum VARCHAR(64) NOT NULL,
    storage_key VARCHAR(512) NOT NULL,
    iv VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_file_shares_expires_at ON file_shares (expires_at);
CREATE INDEX IF NOT EXISTS idx_file_blobs_share_code ON file_blobs (share_code);

CREATE TABLE IF NOT EXISTS short_links (
    slug VARCHAR(32) PRIMARY KEY,
    target_url TEXT NOT NULL,
    click_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_short_links_expires_at ON short_links (expires_at);

CREATE TABLE IF NOT EXISTS chat_rooms (
    room_code VARCHAR(64) PRIMARY KEY,
    is_e2ee BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS chat_messages (
    msg_id VARCHAR(64) PRIMARY KEY,
    room_code VARCHAR(64) NOT NULL REFERENCES chat_rooms(room_code) ON DELETE CASCADE,
    sender_peer_id VARCHAR(64) NOT NULL,
    sender_name VARCHAR(64) NOT NULL,
    msg_type VARCHAR(24) NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    self_destruct_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_room_created ON chat_messages (room_code, created_at);
CREATE INDEX IF NOT EXISTS idx_chat_rooms_expires_at ON chat_rooms (expires_at);

COMMIT;

-- Rollback Strategy (001_initial_schema.down.sql):
-- DROP TABLE IF EXISTS chat_messages, chat_rooms, short_links, file_blobs, file_shares, ephemeral_items CASCADE;
