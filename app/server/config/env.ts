import crypto from 'node:crypto';
import path from 'node:path';
import { z } from 'zod';

const booleanFlag = z
  .union([z.boolean(), z.string()])
  .transform((val) => {
    if (typeof val === 'boolean') return val;
    const normalized = val.trim().toLowerCase();
    return normalized === 'true' || normalized === '1' || normalized === 'yes';
  });

// Oracle Cloud Always Free Ampere A1 5-10% Budget Defaults:
// Full Free Tier = 4 OCPU, 24 GB RAM, 200 GB Block Volume.
// 5-10% Target = 0.25-0.4 OCPU, 1.5 GB RAM (384 MB V8 heap), 10 GB Disk Cap (5% of 200 GB).
const DEFAULT_5_PERCENT_OCI_STORAGE_BYTES = 10 * 1024 * 1024 * 1024; // 10 GB (5% of 200 GB)
const DEFAULT_LOW_RAM_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB per upload

const BaseEnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  W8N_DOMAIN: z.string().min(1).default('localhost:3000'),
  DATA_DIR: z.string().min(1).default('./data'),
  SQLITE_PATH: z.string().optional(),
  MAX_UPLOAD_BYTES: z.coerce
    .number()
    .int()
    .min(1024 * 1024)
    .max(200 * 1024 * 1024)
    .default(DEFAULT_LOW_RAM_UPLOAD_BYTES),
  MAX_STORAGE_BYTES: z.coerce
    .number()
    .int()
    .min(10 * 1024 * 1024)
    .max(20 * 1024 * 1024 * 1024) // Hard cap at 20 GB (10% of OCI Free 200 GB)
    .default(DEFAULT_5_PERCENT_OCI_STORAGE_BYTES),
  DEFAULT_EXPIRY_HOURS: z.coerce.number().int().min(1).max(96).default(96),
  TURNSTILE_ENABLED: booleanFlag.default(false),
  TURNSTILE_SITE_KEY: z.string().optional().default(''),
  TURNSTILE_SECRET_KEY: z.string().optional().default(''),
  HMAC_RATE_LIMIT_SECRET: z.string().optional().default(''),
});

export interface ValidatedEnv {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;
  W8N_DOMAIN: string;
  DATA_DIR: string;
  SQLITE_PATH: string;
  BLOB_DIR: string;
  MAX_UPLOAD_BYTES: number;
  MAX_STORAGE_BYTES: number;
  DEFAULT_EXPIRY_HOURS: number;
  TURNSTILE_ENABLED: boolean;
  TURNSTILE_SITE_KEY: string;
  TURNSTILE_SECRET_KEY: string;
  HMAC_RATE_LIMIT_SECRET: string;
}

export function validateEnv(
  rawEnv: Record<string, string | undefined> = process.env
): ValidatedEnv {
  const parsed = BaseEnvSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`[w8n boot fatal] Invalid environment configuration: ${issues}`);
  }

  const cfg = parsed.data;

  if (cfg.NODE_ENV === 'production') {
    if (!cfg.HMAC_RATE_LIMIT_SECRET || cfg.HMAC_RATE_LIMIT_SECRET.length < 32) {
      throw new Error(
        '[w8n boot fatal] Production requires HMAC_RATE_LIMIT_SECRET of at least 32 characters'
      );
    }
  }

  if (cfg.TURNSTILE_ENABLED) {
    if (!cfg.TURNSTILE_SITE_KEY.trim() || !cfg.TURNSTILE_SECRET_KEY.trim()) {
      throw new Error(
        '[w8n boot fatal] TURNSTILE_ENABLED=true requires both TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY'
      );
    }
  }

  const resolvedDataDir = path.resolve(process.cwd(), cfg.DATA_DIR);
  const sqlitePath = cfg.SQLITE_PATH
    ? cfg.SQLITE_PATH === ':memory:'
      ? ':memory:'
      : path.resolve(process.cwd(), cfg.SQLITE_PATH)
    : path.join(resolvedDataDir, 'w8n.sqlite');

  const hmacSecret =
    cfg.HMAC_RATE_LIMIT_SECRET && cfg.HMAC_RATE_LIMIT_SECRET.length >= 32
      ? cfg.HMAC_RATE_LIMIT_SECRET
      : crypto.randomBytes(32).toString('hex');

  return {
    NODE_ENV: cfg.NODE_ENV,
    PORT: cfg.PORT,
    W8N_DOMAIN: cfg.W8N_DOMAIN,
    DATA_DIR: resolvedDataDir,
    SQLITE_PATH: sqlitePath,
    BLOB_DIR: path.join(resolvedDataDir, 'blobs'),
    MAX_UPLOAD_BYTES: cfg.MAX_UPLOAD_BYTES,
    MAX_STORAGE_BYTES: cfg.MAX_STORAGE_BYTES,
    DEFAULT_EXPIRY_HOURS: cfg.DEFAULT_EXPIRY_HOURS,
    TURNSTILE_ENABLED: cfg.TURNSTILE_ENABLED,
    TURNSTILE_SITE_KEY: cfg.TURNSTILE_SITE_KEY,
    TURNSTILE_SECRET_KEY: cfg.TURNSTILE_SECRET_KEY,
    HMAC_RATE_LIMIT_SECRET: hmacSecret,
  };
}

export const env: ValidatedEnv = validateEnv(process.env);
