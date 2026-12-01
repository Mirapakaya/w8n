import crypto from 'node:crypto';
import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { env } from '../config/env.js';

interface RateBucket {
  count: number;
  resetAt: number;
}

export class EphemeralHmacRateLimiter {
  private readonly buckets = new Map<string, RateBucket>();
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly scope: string;
  private readonly secret: string;

  constructor(options: {
    scope: string;
    windowMs: number;
    maxRequests: number;
    secret?: string;
  }) {
    this.scope = options.scope;
    this.windowMs = options.windowMs;
    this.maxRequests = options.maxRequests;
    this.secret = options.secret || env.HMAC_RATE_LIMIT_SECRET;
  }

  public deriveBlindBucketId(rawAddress: string, now: number = Date.now()): string {
    const hourEpoch = Math.floor(now / (60 * 60 * 1000));
    return crypto
      .createHmac('sha256', `${this.secret}:${hourEpoch}`)
      .update(`${this.scope}:${rawAddress}`)
      .digest('base64url')
      .slice(0, 20);
  }

  public consume(
    rawAddress: string,
    now: number = Date.now()
  ): { allowed: boolean; remaining: number; retryAfterSec: number; bucketId: string } {
    this.sweep(now);
    const bucketId = this.deriveBlindBucketId(rawAddress, now);
    const existing = this.buckets.get(bucketId);

    if (!existing || now >= existing.resetAt) {
      this.buckets.set(bucketId, {
        count: 1,
        resetAt: now + this.windowMs,
      });
      return {
        allowed: true,
        remaining: Math.max(0, this.maxRequests - 1),
        retryAfterSec: 0,
        bucketId,
      };
    }

    existing.count += 1;
    if (existing.count > this.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
        bucketId,
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - existing.count),
      retryAfterSec: 0,
      bucketId,
    };
  }

  public sweep(now: number = Date.now()): number {
    let removed = 0;
    for (const [id, bucket] of this.buckets.entries()) {
      if (now >= bucket.resetAt) {
        this.buckets.delete(id);
        removed++;
      }
    }
    return removed;
  }

  public middleware(): RequestHandler {
    return (req: Request, res: Response, next: NextFunction): void => {
      const transientSource =
        (typeof req.headers['cf-connecting-ip'] === 'string' &&
          req.headers['cf-connecting-ip']) ||
        req.socket?.remoteAddress ||
        '127.0.0.1';

      const verdict = this.consume(transientSource);
      res.setHeader('X-RateLimit-Limit', String(this.maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(verdict.remaining));

      if (!verdict.allowed) {
        res.setHeader('Retry-After', String(verdict.retryAfterSec));
        res.status(429).json({
          error: 'Rate limit exceeded. Try again shortly.',
          retryAfterSec: verdict.retryAfterSec,
        });
        return;
      }

      next();
    };
  }
}

export const createActionLimiter = new EphemeralHmacRateLimiter({
  scope: 'create_mutation',
  windowMs: 60 * 1000,
  maxRequests: 45,
});

export const readActionLimiter = new EphemeralHmacRateLimiter({
  scope: 'read_query',
  windowMs: 60 * 1000,
  maxRequests: 180,
});
