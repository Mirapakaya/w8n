import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from '../config/env.js';
import { FilesystemBlobStore } from './blobStore.js';

export interface StoreRecord<T = unknown> {
  key: string;
  namespace: string;
  value: T;
  createdAt: number;
  expiresAt: number;
}

export interface Store {
  get<T = unknown>(namespace: string, key: string): T | null;
  put<T = unknown>(
    namespace: string,
    key: string,
    value: T,
    ttlMs?: number
  ): StoreRecord<T>;
  delete(namespace: string, key: string): boolean;
  list<T = unknown>(namespace: string): StoreRecord<T>[];
  sweep(now?: number): number;
}

interface SqliteRow {
  namespace: string;
  key: string;
  value_type: 'json' | 'buffer';
  value_json: string | null;
  value_blob: Uint8Array | null;
  created_at: number;
  expires_at: number;
}

const DEFAULT_TTL_MS = 96 * 60 * 60 * 1000; // 96 hours
const BLOB_NAMESPACES = new Set([
  'warp_blob',
  'warp_chunk',
  'voice_memo_blob',
  'screen_rec_blob',
]);

export class SqliteStore implements Store {
  private readonly db: DatabaseSync;
  private readonly blobStore: FilesystemBlobStore | null;

  constructor(
    dbPath: string,
    blobStore: FilesystemBlobStore | null = null
  ) {
    if (dbPath !== ':memory:') {
      const dir = path.dirname(dbPath);
      fs.mkdirSync(dir, { recursive: true });
    }

    this.blobStore = blobStore;
    this.db = new DatabaseSync(dbPath);
    // Low-RAM & Disk-Reclaim SQLite PRAGMAs:
    // - secure_delete = ON (zero-fills deleted B-tree pages immediately)
    // - cache_size = -12000 (12 MB max page cache in RAM)
    // - mmap_size = 33554432 (32 MB mmap cap)
    // - journal_size_limit = 16777216 (16 MB max WAL journal)
    // - auto_vacuum = INCREMENTAL (reclaims pages immediately when notes burn)
    this.db.exec(`
      PRAGMA secure_delete = ON;
      PRAGMA auto_vacuum = INCREMENTAL;
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA temp_store = MEMORY;
      PRAGMA cache_size = -12000;
      PRAGMA mmap_size = 33554432;
      PRAGMA journal_size_limit = 16777216;
      PRAGMA foreign_keys = ON;
      PRAGMA busy_timeout = 5000;

      CREATE TABLE IF NOT EXISTS kv_store (
        namespace TEXT NOT NULL,
        key TEXT NOT NULL,
        value_type TEXT NOT NULL CHECK (value_type IN ('json', 'buffer')),
        value_json TEXT,
        value_blob BLOB,
        expires_at INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (namespace, key)
      );

      CREATE INDEX IF NOT EXISTS idx_kv_store_expiry
        ON kv_store (expires_at);

      CREATE INDEX IF NOT EXISTS idx_kv_store_ns_expiry
        ON kv_store (namespace, expires_at);
    `);

    if (dbPath !== ':memory:') {
      for (const suffix of ['', '-wal', '-shm']) {
        const target = `${dbPath}${suffix}`;
        if (fs.existsSync(target)) {
          try {
            fs.chmodSync(target, 0o600);
          } catch {
            // Ignore on filesystems that do not support POSIX chmod
          }
        }
      }
    }
  }

  private compositeBlobKey(namespace: string, key: string): string {
    return `${namespace}__${key}`.replace(/[^a-zA-Z0-9_-]/g, '_');
  }

  private deserialize<T>(row: SqliteRow): T {
    if (row.value_type === 'buffer' && row.value_blob) {
      return Buffer.from(row.value_blob) as unknown as T;
    }
    return JSON.parse(row.value_json ?? 'null') as T;
  }

  get<T = unknown>(namespace: string, key: string): T | null {
    if (this.blobStore && BLOB_NAMESPACES.has(namespace)) {
      const buf = this.blobStore.get(this.compositeBlobKey(namespace, key));
      return (buf as unknown as T) ?? null;
    }

    const stmt = this.db.prepare(`
      SELECT namespace, key, value_type, value_json, value_blob, created_at, expires_at
      FROM kv_store
      WHERE namespace = ? AND key = ?
    `);
    const row = stmt.get(namespace, key) as unknown as SqliteRow | undefined;
    if (!row) return null;

    if (Date.now() > Number(row.expires_at)) {
      this.delete(namespace, key);
      return null;
    }

    return this.deserialize<T>(row);
  }

  put<T = unknown>(
    namespace: string,
    key: string,
    value: T,
    ttlMs: number = DEFAULT_TTL_MS
  ): StoreRecord<T> {
    const now = Date.now();
    const safeTtl = Math.max(1, ttlMs);
    const expiresAt = now + safeTtl;

    if (
      this.blobStore &&
      BLOB_NAMESPACES.has(namespace) &&
      (Buffer.isBuffer(value) || value instanceof Uint8Array)
    ) {
      const buf = Buffer.isBuffer(value) ? value : Buffer.from(value);
      this.blobStore.put(this.compositeBlobKey(namespace, key), buf, safeTtl);
      return {
        key,
        namespace,
        value,
        createdAt: now,
        expiresAt,
      };
    }

    const stmt = this.db.prepare(`
      INSERT INTO kv_store (namespace, key, value_type, value_json, value_blob, expires_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (namespace, key) DO UPDATE SET
        value_type = excluded.value_type,
        value_json = excluded.value_json,
        value_blob = excluded.value_blob,
        expires_at = excluded.expires_at
    `);

    if (Buffer.isBuffer(value) || value instanceof Uint8Array) {
      const buf = Buffer.isBuffer(value) ? value : Buffer.from(value);
      stmt.run(namespace, key, 'buffer', null, buf, expiresAt, now);
    } else {
      stmt.run(
        namespace,
        key,
        'json',
        JSON.stringify(value),
        null,
        expiresAt,
        now
      );
    }

    return {
      key,
      namespace,
      value,
      createdAt: now,
      expiresAt,
    };
  }

  delete(namespace: string, key: string): boolean {
    if (this.blobStore && BLOB_NAMESPACES.has(namespace)) {
      return this.blobStore.delete(this.compositeBlobKey(namespace, key));
    }

    const stmt = this.db.prepare(`
      DELETE FROM kv_store WHERE namespace = ? AND key = ?
    `);
    const result = stmt.run(namespace, key);
    return Number(result.changes) > 0;
  }

  list<T = unknown>(namespace: string): StoreRecord<T>[] {
    const now = Date.now();
    this.db
      .prepare('DELETE FROM kv_store WHERE namespace = ? AND expires_at <= ?')
      .run(namespace, now);

    const stmt = this.db.prepare(`
      SELECT namespace, key, value_type, value_json, value_blob, created_at, expires_at
      FROM kv_store
      WHERE namespace = ? AND expires_at > ?
      ORDER BY created_at DESC
    `);

    const rows = stmt.all(namespace, now) as unknown as SqliteRow[];
    return rows.map((row) => ({
      key: row.key,
      namespace: row.namespace,
      value: this.deserialize<T>(row),
      createdAt: Number(row.created_at),
      expiresAt: Number(row.expires_at),
    }));
  }

  sweep(now: number = Date.now()): number {
    const stmt = this.db.prepare('DELETE FROM kv_store WHERE expires_at <= ?');
    const res = stmt.run(now);
    const changes = Number(res.changes);
    if (changes > 0) {
      try {
        this.db.exec('PRAGMA incremental_vacuum(32);');
        this.db.exec('PRAGMA wal_checkpoint(PASSIVE);');
      } catch {
        // Ignore checkpoint contention
      }
    }
    const blobPurged = this.blobStore ? this.blobStore.sweep(now) : 0;
    return changes + blobPurged;
  }

  close(): void {
    this.db.close();
  }
}

export const blobStore = new FilesystemBlobStore(
  env.BLOB_DIR,
  env.MAX_STORAGE_BYTES
);

export const store: Store = new SqliteStore(env.SQLITE_PATH, blobStore);
