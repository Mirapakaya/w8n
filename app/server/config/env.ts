import crypto from 'node:crypto';
import path from 'node:path';
import { z } from 'zod';

const DEFAULT_STORAGE_QUOTA_BYTES = 10 * 1024 * 1024 * 1024; // 10 GB
const DEFAULT_LOW_RAM_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB per upload
const DEFAULT_SMTP_MAX_BYTES = 256 * 1024; // 256 KiB per inbound SMTP message

const BaseEnvSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  W8N_DOMAIN: z.string().min(1).default('localhost:3000'),
  MAIL_DOMAIN: z.string().min(1).default('mail.w8n.pw'),
  SMTP_HOST: z.string().min(1).default('0.0.0.0'),
  SMTP_PORT: z.coerce.number().int().min(0).max(65535).default(2525),
  SMTP_MAX_BYTES: z.coerce
    .number()
    .int()
    .min(16 * 1024)
    .max(1024 * 1024)
    .default(DEFAULT_SMTP_MAX_BYTES),
  TURN_HOST: z.string().min(1).default('w8n.pw'),
  TURN_PORT: z.coerce.number().int().min(1).max(65535).default(3478),
  TURN_TTL_SECONDS: z.coerce.number().int().min(300).max(86400).default(3600),
  TURN_STATIC_SECRET: z.string().optional().default(''),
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
    .max(20 * 1024 * 1024 * 1024) // Hard cap at 20 GB
    .default(DEFAULT_STORAGE_QUOTA_BYTES),
  DEFAULT_EXPIRY_HOURS: z.coerce.number().int().min(1).max(96).default(96),
  POW_BASE_DIFFICULTY: z.coerce.number().int().min(4).max(20).default(10),
  POW_TTL_MS: z.coerce.number().int().min(30_000).max(900_000).default(300_000),
  HMAC_RATE_LIMIT_SECRET: z.string().optional().default(''),
});

export interface ValidatedEnv {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;
  W8N_DOMAIN: string;
  MAIL_DOMAIN: string;
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_MAX_BYTES: number;
  TURN_HOST: string;
  TURN_PORT: number;
  TURN_TTL_SECONDS: number;
  TURN_STATIC_SECRET: string;
  DATA_DIR: string;
  SQLITE_PATH: string;
  BLOB_DIR: string;
  MAX_UPLOAD_BYTES: number;
  MAX_STORAGE_BYTES: number;
  DEFAULT_EXPIRY_HOURS: number;
  POW_BASE_DIFFICULTY: number;
  POW_TTL_MS: number;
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

  const turnSecret =
    cfg.TURN_STATIC_SECRET && cfg.TURN_STATIC_SECRET.length >= 16
      ? cfg.TURN_STATIC_SECRET
      : hmacSecret;

  return {
    NODE_ENV: cfg.NODE_ENV,
    PORT: cfg.PORT,
    W8N_DOMAIN: cfg.W8N_DOMAIN,
    MAIL_DOMAIN: cfg.MAIL_DOMAIN.trim().toLowerCase(),
    SMTP_HOST: cfg.SMTP_HOST,
    SMTP_PORT: cfg.SMTP_PORT,
    SMTP_MAX_BYTES: cfg.SMTP_MAX_BYTES,
    TURN_HOST: cfg.TURN_HOST.trim().toLowerCase().replace(/:\d+$/, ''),
    TURN_PORT: cfg.TURN_PORT,
    TURN_TTL_SECONDS: cfg.TURN_TTL_SECONDS,
    TURN_STATIC_SECRET: turnSecret,
    DATA_DIR: resolvedDataDir,
    SQLITE_PATH: sqlitePath,
    BLOB_DIR: path.join(resolvedDataDir, 'blobs'),
    MAX_UPLOAD_BYTES: cfg.MAX_UPLOAD_BYTES,
    MAX_STORAGE_BYTES: cfg.MAX_STORAGE_BYTES,
    DEFAULT_EXPIRY_HOURS: cfg.DEFAULT_EXPIRY_HOURS,
    POW_BASE_DIFFICULTY: cfg.POW_BASE_DIFFICULTY,
    POW_TTL_MS: cfg.POW_TTL_MS,
    HMAC_RATE_LIMIT_SECRET: hmacSecret,
  };
}

export const env: ValidatedEnv = validateEnv(process.env);
