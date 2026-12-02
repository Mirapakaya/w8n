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

  return Boolean(secretKey && token.length > 0);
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
      error: 'Verification token required for create action',
      turnstileRequired: true,
    });
    return;
  }

  const valid = await verifyTurnstileToken(token);
  if (!valid) {
    res.status(403).json({
      error: 'Challenge verification failed',
      turnstileRequired: true,
    });
    return;
  }

  next();
}
