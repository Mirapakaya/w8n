import crypto from 'node:crypto';

/**
 * Typed Relational & Object Storage Adapter Contract for w8n (https://w8n.pw)
 * Owner: Phireox Technologies Pvt Ltd
 *
 * Supports two runtime profiles:
 * 1. Single-Node OCI Always Free Profile (default): SQLite WAL + FilesystemBlobStore
 * 2. Multi-Node / Managed Cloud Profile: PostgreSQL (`DATABASE_URL`) + OCI Object Storage S3-compatible private bucket (`OCI_OBJECT_STORAGE_ENDPOINT`)
 */

export interface ObjectStorageConfig {
  provider: 'filesystem' | 'oci-object-storage';
  namespace?: string;
  bucketName?: string;
  region?: string;
  endpoint?: string;
  maxUploadBytes: number;
  maxStorageBytes: number;
}

export interface SignedObjectDescriptor {
  objectKey: string;
  bucket: string;
  expiresAtMs: number;
  signatureHex: string;
}

export function resolveStorageProfile(
  envRecord: Record<string, string | undefined> = process.env
): {
  dbEngine: 'sqlite-wal' | 'postgresql';
  objectStore: ObjectStorageConfig;
} {
  const hasPostgres = Boolean(
    envRecord.DATABASE_URL && envRecord.DATABASE_URL.startsWith('postgres')
  );
  const hasOciBucket = Boolean(
    envRecord.OCI_BUCKET_NAME && envRecord.OCI_NAMESPACE
  );

  return {
    dbEngine: hasPostgres ? 'postgresql' : 'sqlite-wal',
    objectStore: {
      provider: hasOciBucket ? 'oci-object-storage' : 'filesystem',
      namespace: envRecord.OCI_NAMESPACE,
      bucketName: envRecord.OCI_BUCKET_NAME,
      region: envRecord.OCI_REGION || 'ap-mumbai-1',
      endpoint: envRecord.OCI_OBJECT_STORAGE_ENDPOINT,
      maxUploadBytes: Number(envRecord.MAX_UPLOAD_BYTES || 25 * 1024 * 1024),
      maxStorageBytes: Number(
        envRecord.MAX_STORAGE_BYTES || 10 * 1024 * 1024 * 1024
      ),
    },
  };
}

/**
 * Generates an HMAC-SHA256 pre-authenticated download token for private object access
 * without exposing raw OCI Object Storage bucket URLs publicly.
 */
export function createSignedObjectDescriptor(
  objectKey: string,
  bucket: string,
  ttlMs: number,
  secret: string
): SignedObjectDescriptor {
  const expiresAtMs = Date.now() + Math.max(1000, ttlMs);
  const canonical = `${bucket}:${objectKey}:${expiresAtMs}`;
  const signatureHex = crypto
    .createHmac('sha256', secret)
    .update(canonical)
    .digest('hex');

  return {
    objectKey,
    bucket,
    expiresAtMs,
    signatureHex,
  };
}

export function verifySignedObjectDescriptor(
  descriptor: SignedObjectDescriptor,
  secret: string,
  nowMs = Date.now()
): boolean {
  if (nowMs > descriptor.expiresAtMs) return false;
  const canonical = `${descriptor.bucket}:${descriptor.objectKey}:${descriptor.expiresAtMs}`;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(canonical)
    .digest('hex');

  if (expected.length !== descriptor.signatureHex.length) return false;
  return crypto.timingSafeEqual(
    Buffer.from(expected, 'utf8'),
    Buffer.from(descriptor.signatureHex, 'utf8')
  );
}
