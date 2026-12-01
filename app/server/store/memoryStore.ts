import { env } from '../config/env.js';
import { FilesystemBlobStore } from './blobStore.js';
import { SqliteStore } from './sqliteStore.js';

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

const DEFAULT_TTL_MS = 96 * 60 * 60 * 1000; // 96 hours

export class InMemoryStore implements Store {
  private readonly records = new Map<string, StoreRecord<unknown>>();

  private compositeKey(namespace: string, key: string): string {
    return `${namespace}:${key}`;
  }

  public get<T = unknown>(namespace: string, key: string): T | null {
    const ck = this.compositeKey(namespace, key);
    const rec = this.records.get(ck);
    if (!rec) return null;
    if (Date.now() > rec.expiresAt) {
      this.records.delete(ck);
      return null;
    }
    return rec.value as T;
  }

  public put<T = unknown>(
    namespace: string,
    key: string,
    value: T,
    ttlMs: number = DEFAULT_TTL_MS
  ): StoreRecord<T> {
    const now = Date.now();
    const record: StoreRecord<T> = {
      key,
      namespace,
      value,
      createdAt: now,
      expiresAt: now + Math.max(1, ttlMs),
    };
    this.records.set(this.compositeKey(namespace, key), record);
    return record;
  }

  public delete(namespace: string, key: string): boolean {
    return this.records.delete(this.compositeKey(namespace, key));
  }

  public list<T = unknown>(namespace: string): StoreRecord<T>[] {
    const now = Date.now();
    const out: StoreRecord<T>[] = [];
    for (const [ck, rec] of this.records.entries()) {
      if (now > rec.expiresAt) {
        this.records.delete(ck);
        continue;
      }
      if (rec.namespace === namespace) {
        out.push(rec as StoreRecord<T>);
      }
    }
    return out;
  }

  public sweep(now: number = Date.now()): number {
    let purged = 0;
    for (const [ck, rec] of this.records.entries()) {
      if (now >= rec.expiresAt) {
        this.records.delete(ck);
        purged++;
      }
    }
    return purged;
  }
}

export const blobStore = new FilesystemBlobStore(
  env.BLOB_DIR,
  env.MAX_STORAGE_BYTES
);

export const store: Store = new SqliteStore(env.SQLITE_PATH, blobStore);
