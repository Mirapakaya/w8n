import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface BlobMetadata {
  key: string;
  size: number;
  sha256: string;
  expiresAt: number;
}

const SAFE_KEY_RE = /^[a-zA-Z0-9_-]{1,128}$/;

export class FilesystemBlobStore {
  private readonly blobDir: string;
  private readonly maxStorageBytes: number;
  private readonly metaIndex = new Map<string, BlobMetadata>();

  constructor(
    blobDir: string,
    maxStorageBytes: number = 10 * 1024 * 1024 * 1024 // 10 GB (5% of OCI Free 200 GB)
  ) {
    this.blobDir = path.resolve(blobDir);
    this.maxStorageBytes = maxStorageBytes;
    fs.mkdirSync(this.blobDir, { recursive: true });
    this.hydrateExistingBlobs();
  }

  private assertSafeKey(key: string): string {
    if (!SAFE_KEY_RE.test(key)) {
      throw new Error('Invalid blob key format');
    }
    const resolved = path.resolve(this.blobDir, `${key}.bin`);
    if (!resolved.startsWith(this.blobDir + path.sep)) {
      throw new Error('Path traversal rejected');
    }
    return resolved;
  }

  private assertSafeMetaPath(key: string): string {
    if (!SAFE_KEY_RE.test(key)) {
      throw new Error('Invalid blob key format');
    }
    const resolved = path.resolve(this.blobDir, `${key}.meta.json`);
    if (!resolved.startsWith(this.blobDir + path.sep)) {
      throw new Error('Path traversal rejected');
    }
    return resolved;
  }

  private hydrateExistingBlobs(): void {
    try {
      const entries = fs.readdirSync(this.blobDir);
      for (const entry of entries) {
        if (!entry.endsWith('.meta.json')) continue;
        const metaPath = path.join(this.blobDir, entry);
        try {
          const raw = fs.readFileSync(metaPath, 'utf8');
          const parsed = JSON.parse(raw) as BlobMetadata;
          if (parsed && SAFE_KEY_RE.test(parsed.key)) {
            this.metaIndex.set(parsed.key, parsed);
          }
        } catch {
          // Ignore corrupt metadata file
        }
      }
    } catch {
      // Directory empty or unreadable
    }
  }

  totalBytesUsed(): number {
    let total = 0;
    for (const meta of this.metaIndex.values()) {
      total += meta.size;
    }
    return total;
  }

  quotaBytes(): number {
    return this.maxStorageBytes;
  }

  /**
   * OCI 5-10% Free-Tier Self-Healing Eviction Governor:
   * When total bytes + incoming bytes exceeds 85% of the storage budget,
   * evicts nearest-to-expiry ephemeral blobs until usage drops below 75%.
   */
  public evictToFit(incomingBytes: number): number {
    this.sweep();
    if (incomingBytes > this.maxStorageBytes) {
      throw new Error('Single blob exceeds total storage quota');
    }

    const highWaterMark = Math.floor(this.maxStorageBytes * 0.85);
    const lowWaterTarget = Math.floor(
      Math.min(this.maxStorageBytes - incomingBytes, this.maxStorageBytes * 0.75)
    );

    if (
      this.totalBytesUsed() + incomingBytes <= this.maxStorageBytes &&
      this.totalBytesUsed() + incomingBytes <= highWaterMark
    ) {
      return 0;
    }

    const sortedByExpiry = Array.from(this.metaIndex.values()).sort(
      (a, b) => a.expiresAt - b.expiresAt
    );

    let evicted = 0;
    for (const candidate of sortedByExpiry) {
      if (this.totalBytesUsed() <= lowWaterTarget) {
        break;
      }
      this.delete(candidate.key);
      evicted++;
    }

    if (this.totalBytesUsed() + incomingBytes > this.maxStorageBytes) {
      throw new Error('Storage quota exceeded');
    }
    return evicted;
  }

  put(key: string, buffer: Buffer, ttlMs: number): BlobMetadata {
    const filePath = this.assertSafeKey(key);
    const metaPath = this.assertSafeMetaPath(key);

    this.evictToFit(buffer.length);

    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    const expiresAt = Date.now() + Math.max(1, ttlMs);
    const meta: BlobMetadata = {
      key,
      size: buffer.length,
      sha256,
      expiresAt,
    };

    const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    fs.writeFileSync(tmpPath, buffer, { mode: 0o600 });
    fs.renameSync(tmpPath, filePath);
    fs.writeFileSync(metaPath, JSON.stringify(meta), { mode: 0o600 });
    this.metaIndex.set(key, meta);

    return meta;
  }

  get(key: string): Buffer | null {
    const filePath = this.assertSafeKey(key);
    const meta = this.metaIndex.get(key);
    if (!meta) {
      if (fs.existsSync(filePath)) {
        this.secureUnlink(filePath);
      }
      return null;
    }

    if (Date.now() > meta.expiresAt) {
      this.delete(key);
      return null;
    }

    if (!fs.existsSync(filePath)) {
      this.metaIndex.delete(key);
      return null;
    }

    return fs.readFileSync(filePath);
  }

  delete(key: string): boolean {
    const filePath = this.assertSafeKey(key);
    const metaPath = this.assertSafeMetaPath(key);
    const existed = this.metaIndex.delete(key) || fs.existsSync(filePath);

    this.secureUnlink(filePath);
    this.secureUnlink(metaPath);
    return existed;
  }

  private secureUnlink(targetPath: string): void {
    try {
      if (!fs.existsSync(targetPath)) return;
      const stat = fs.statSync(targetPath);
      if (stat.isFile() && stat.size > 0 && stat.size <= 32 * 1024 * 1024) {
        const zeros = Buffer.alloc(Math.min(stat.size, 65536), 0);
        const fd = fs.openSync(targetPath, 'r+');
        try {
          fs.writeSync(fd, zeros, 0, zeros.length, 0);
          fs.fsyncSync(fd);
        } finally {
          fs.closeSync(fd);
        }
      }
      fs.unlinkSync(targetPath);
    } catch {
      // Ignore concurrent deletion errors
    }
  }

  sweep(now: number = Date.now()): number {
    let removed = 0;
    for (const [key, meta] of this.metaIndex.entries()) {
      if (now >= meta.expiresAt) {
        this.delete(key);
        removed++;
      }
    }
    return removed;
  }
}
