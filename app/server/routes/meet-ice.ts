import crypto from 'node:crypto';
import express, { type Request, type Response } from 'express';
import { roundTimestampToMinute } from '@w8n/core';
import { env } from '../config/env.js';
import { randomCode } from '../utils/http.js';

const router = express.Router();

export const MAX_MEET_PEERS = 4;

export interface TurnIceCredentials {
  iceServers: {
    urls: string[];
    username?: string;
    credential?: string;
  }[];
  ttlSeconds: number;
  expiresAt: number;
  maxPeers: number;
}

/**
 * Generates short-lived coturn REST API (use-auth-secret) HMAC-SHA1 credentials
 * bound to our own self-hosted TURN/STUN origin (zero third-party STUN/TURN hosts).
 */
export function issueCoturnIceCredentials(
  options?: {
    turnHost?: string;
    turnPort?: number;
    staticSecret?: string;
    ttlSeconds?: number;
    nowMs?: number;
  }
): TurnIceCredentials {
  const host = (options?.turnHost || env.TURN_HOST || 'w8n.pw')
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, '');
  const port = options?.turnPort ?? env.TURN_PORT ?? 3478;
  const secret = options?.staticSecret || env.TURN_STATIC_SECRET;
  const ttlSeconds = Math.min(86400, Math.max(300, options?.ttlSeconds ?? env.TURN_TTL_SECONDS));
  const nowMs = options?.nowMs ?? Date.now();

  const expiryUnixSec = Math.floor(nowMs / 1000) + ttlSeconds;
  const sessionTag = randomCode(8).toLowerCase();
  const username = `${expiryUnixSec}:w8n_${sessionTag}`;
  const credential = crypto
    .createHmac('sha1', secret)
    .update(username, 'utf8')
    .digest('base64');

  return {
    iceServers: [
      {
        urls: [`stun:${host}:${port}`],
      },
      {
        urls: [
          `turn:${host}:${port}?transport=udp`,
          `turn:${host}:${port}?transport=tcp`,
        ],
        username,
        credential,
      },
    ],
    ttlSeconds,
    expiresAt: roundTimestampToMinute(nowMs + ttlSeconds * 1000),
    maxPeers: MAX_MEET_PEERS,
  };
}

router.post('/ice', (_req: Request, res: Response) => {
  const creds = issueCoturnIceCredentials();
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(creds);
});

export default router;
