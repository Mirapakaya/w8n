import crypto from 'node:crypto';

export interface ObjectStorageConfig {
  provider: 'filesystem' | 'object-storage';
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
  const hasBucket = Boolean(
    envRecord.STORAGE_BUCKET_NAME && envRecord.STORAGE_NAMESPACE
  );

  return {
    dbEngine: hasPostgres ? 'postgresql' : 'sqlite-wal',
    objectStore: {
      provider: hasBucket ? 'object-storage' : 'filesystem',
      namespace: envRecord.STORAGE_NAMESPACE,
      bucketName: envRecord.STORAGE_BUCKET_NAME,
      region: envRecord.STORAGE_REGION || 'ap-south-1',
      endpoint: envRecord.STORAGE_ENDPOINT,
      maxUploadBytes: Number(envRecord.MAX_UPLOAD_BYTES || 25 * 1024 * 1024),
      maxStorageBytes: Number(
        envRecord.MAX_STORAGE_BYTES || 10 * 1024 * 1024 * 1024
      ),
    },
  };
}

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
