import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';

interface TurnstileVerifyResponse {
  success: boolean;
  'error-codes'?: string[];
}

export async function verifyTurnstileToken(
  token: string,
  secretKey: string = env.TURNSTILE_SECRET_KEY
): Promise<boolean> {
  if (!token || typeof token !== 'string' || token.length > 2048) {
    return false;
  }

  const form = new URLSearchParams();
  form.set('secret', secretKey);
  form.set('response', token);
  // Privacy guarantee: never forward visitor remoteip to Cloudflare siteverify.

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
        signal: controller.signal,
      }
    );
    if (!response.ok) return false;
    const data = (await response.json()) as TurnstileVerifyResponse;
    return Boolean(data.success);
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export async function turnstileMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!env.TURNSTILE_ENABLED) {
    next();
    return;
  }

  // Only enforce on mutating create requests
  if (req.method !== 'POST') {
    next();
    return;
  }

  const headerToken = req.headers['x-turnstile-token'];
  const bodyToken =
    req.body && typeof req.body === 'object'
      ? (req.body as Record<string, unknown>).turnstileToken
      : undefined;
  const token =
    typeof headerToken === 'string'
      ? headerToken
      : typeof bodyToken === 'string'
        ? bodyToken
        : '';

  if (!token) {
    res.status(403).json({
      error: 'Cloudflare Turnstile verification token required for create action',
      turnstileRequired: true,
    });
    return;
  }

  const valid = await verifyTurnstileToken(token);
  if (!valid) {
    res.status(403).json({
      error: 'Cloudflare Turnstile challenge verification failed',
      turnstileRequired: true,
    });
    return;
  }

  next();
}
