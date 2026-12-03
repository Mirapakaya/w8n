import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { countLeadingZeroBits } from '@w8n/core';
import { env } from '../config/env.js';

export interface PowChallenge {
  token: string;
  difficulty: number;
  issuedAt: number;
  expiresAt: number;
}

export interface PowVerifyResult {
  valid: boolean;
  reason?: string;
}

const LOAD_WINDOW_MS = 30_000;
const recentIssuances: number[] = [];
const usedChallengeIds = new Map<string, number>();

export function computeAdaptiveDifficulty(
  recentCount: number,
  baseDifficulty: number = env.POW_BASE_DIFFICULTY
): number {
  if (recentCount > 240) return Math.min(20, baseDifficulty + 4);
  if (recentCount > 120) return Math.min(20, baseDifficulty + 3);
  if (recentCount > 60) return Math.min(20, baseDifficulty + 2);
  if (recentCount > 30) return Math.min(20, baseDifficulty + 1);
  return baseDifficulty;
}

function pruneTracking(now: number): void {
  const cutoff = now - LOAD_WINDOW_MS;
  while (recentIssuances.length > 0 && recentIssuances[0] < cutoff) {
    recentIssuances.shift();
  }
  for (const [id, exp] of usedChallengeIds.entries()) {
    if (exp <= now) {
      usedChallengeIds.delete(id);
    }
  }
}

function signChallengePayload(payload: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
}

export function issuePowChallenge(options?: {
  now?: number;
  difficulty?: number;
  ttlMs?: number;
  secret?: string;
  recentLoadCount?: number;
}): PowChallenge {
  const now = options?.now ?? Date.now();
  pruneTracking(now);
  recentIssuances.push(now);

  const ttlMs = options?.ttlMs ?? env.POW_TTL_MS;
  const secret = options?.secret ?? env.HMAC_RATE_LIMIT_SECRET;
  const loadCount = options?.recentLoadCount ?? recentIssuances.length;
  const difficulty =
    options?.difficulty ??
    computeAdaptiveDifficulty(loadCount, env.POW_BASE_DIFFICULTY);

  const challengeId = crypto.randomBytes(12).toString('base64url');
  const expiresAt = now + ttlMs;
  const body = `${challengeId}.${expiresAt}.${difficulty}`;
  const sig = signChallengePayload(body, secret);
  const token = `${body}.${sig}`;

  return {
    token,
    difficulty,
    issuedAt: now,
    expiresAt,
  };
}

export function verifyPowSolution(params: {
  token: string;
  solution: string;
  now?: number;
  secret?: string;
  minDifficulty?: number;
  replayStore?: Map<string, number>;
}): PowVerifyResult {
  const now = params.now ?? Date.now();
  const secret = params.secret ?? env.HMAC_RATE_LIMIT_SECRET;
  const replayMap = params.replayStore ?? usedChallengeIds;

  if (!params.token || typeof params.token !== 'string') {
    return { valid: false, reason: 'missing_token' };
  }
  if (
    params.solution === undefined ||
    params.solution === null ||
    String(params.solution).length === 0 ||
    String(params.solution).length > 64
  ) {
    return { valid: false, reason: 'missing_solution' };
  }

  const parts = params.token.split('.');
  if (parts.length !== 4) {
    return { valid: false, reason: 'malformed_token' };
  }

  const [challengeId, expRaw, diffRaw, providedSig] = parts;
  const expiresAt = Number(expRaw);
  const difficulty = Number(diffRaw);

  if (
    !challengeId ||
    !Number.isFinite(expiresAt) ||
    !Number.isInteger(difficulty) ||
    difficulty < 4 ||
    difficulty > 24
  ) {
    return { valid: false, reason: 'invalid_token_fields' };
  }

  if (params.minDifficulty !== undefined && difficulty < params.minDifficulty) {
    return { valid: false, reason: 'insufficient_difficulty' };
  }

  const body = `${challengeId}.${expiresAt}.${difficulty}`;
  const expectedSig = signChallengePayload(body, secret);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, reason: 'invalid_signature' };
  }

  if (now > expiresAt) {
    return { valid: false, reason: 'expired_token' };
  }

  for (const [id, exp] of replayMap.entries()) {
    if (exp <= now) {
      replayMap.delete(id);
    }
  }
  if (replayMap.has(challengeId)) {
    return { valid: false, reason: 'replayed_token' };
  }

  const digest = crypto
    .createHash('sha256')
    .update(`${params.token}:${params.solution}`)
    .digest();

  const leadingZeroBits = countLeadingZeroBits(
    new Uint8Array(digest.buffer, digest.byteOffset, digest.byteLength)
  );
  if (leadingZeroBits < difficulty) {
    return { valid: false, reason: 'invalid_proof_of_work' };
  }

  replayMap.set(challengeId, expiresAt);
  return { valid: true };
}

const PROTECTED_CREATE_PREFIXES = [
  '/ghost/create',
  '/share/init',
  '/share/upload',
  '/share/send',
  '/warp/init',
  '/warp/upload',
  '/warp/send',
  '/drop',
  '/paste',
  '/link/shorten',
  '/link/create',
  '/links/shorten',
  '/links/create',
  '/mail/generate',
  '/mail/create',
  '/burner-mail/generate',
  '/burner-mail/create',
  '/voice/upload',
  '/screen/upload',
  '/chat/archive',
];

function requiresPowCheck(req: Request): boolean {
  if (req.method !== 'POST') return false;
  return PROTECTED_CREATE_PREFIXES.some(
    (prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`)
  );
}

export function powChallengeHandler(_req: Request, res: Response): void {
  const challenge = issuePowChallenge();
  res.setHeader('Cache-Control', 'no-store');
  res.json(challenge);
}

export function powMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!requiresPowCheck(req)) {
    next();
    return;
  }

  const token =
    (typeof req.headers['x-pow-token'] === 'string'
      ? req.headers['x-pow-token']
      : '') ||
    (typeof req.body?.powToken === 'string' ? req.body.powToken : '');
  const solution =
    (typeof req.headers['x-pow-solution'] === 'string'
      ? req.headers['x-pow-solution']
      : '') ||
    (typeof req.body?.powSolution === 'string' ? req.body.powSolution : '');

  const check = verifyPowSolution({ token, solution });
  if (!check.valid) {
    res.status(403).json({
      error: `Proof-of-work verification failed (${check.reason || 'invalid'})`,
      reason: check.reason,
      challengeEndpoint: '/api/v1/pow/challenge',
    });
    return;
  }

  next();
}
