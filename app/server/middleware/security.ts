import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

const BASE_DENIED_PERMISSIONS = [
  'accelerometer=()',
  'autoplay=()',
  'browsing-topics=()',
  'encrypted-media=()',
  'fullscreen=(self)',
  'geolocation=()',
  'gyroscope=()',
  'hid=()',
  'idle-detection=()',
  'magnetometer=()',
  'midi=()',
  'payment=()',
  'picture-in-picture=()',
  'publickey-credentials-get=()',
  'screen-wake-lock=()',
  'serial=()',
  'sync-xhr=()',
  'usb=()',
  'xr-spatial-tracking=()',
];

export function buildPermissionsPolicy(pathname: string): string {
  const isMediaRoute =
    pathname.startsWith('/meet') ||
    pathname.startsWith('/voice') ||
    pathname.startsWith('/screen') ||
    pathname.startsWith('/app/meet') ||
    pathname.startsWith('/app/voice') ||
    pathname.startsWith('/app/screen');

  const mediaRules = isMediaRoute
    ? ['camera=(self)', 'microphone=(self)', 'display-capture=(self)']
    : ['camera=()', 'microphone=()', 'display-capture=()'];

  return [...BASE_DENIED_PERMISSIONS, ...mediaRules].join(', ');
}

export function buildCspHeader(nonce: string, hostHeader?: string): string {
  const cleanHost = (hostHeader || 'localhost:3000').replace(/[^a-zA-Z0-9.:-]/g, '');
  const bareHost = cleanHost.split(':')[0];
  const isDev = process.env.NODE_ENV !== 'production';

  // In Vite dev mode, Vite injects inline <style> tags during module evaluation;
  // in production builds, CSS is emitted as self-hosted static stylesheets.
  const styleSrc = isDev ? "style-src 'self' 'unsafe-inline'" : "style-src 'self'";
  const connectSrc = isDev
    ? `connect-src 'self' ws://${cleanHost} wss://${cleanHost} ws://localhost:* http://localhost:* https://dl.${bareHost}`
    : `connect-src 'self' wss://${cleanHost} https://dl.${bareHost}`;

  return [
    "default-src 'none'",
    `script-src 'self' 'nonce-${nonce}' 'wasm-unsafe-eval' https://challenges.cloudflare.com`,
    styleSrc,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    connectSrc,
    `media-src 'self' blob: https://dl.${bareHost}`,
    "worker-src 'self' blob:",
    'frame-src https://challenges.cloudflare.com',
    "manifest-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "object-src 'none'",
  ].join('; ');
}

export function securityMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const nonce = crypto.randomBytes(16).toString('base64');
  res.locals.cspNonce = nonce;

  res.setHeader('Content-Security-Policy', buildCspHeader(nonce, req.headers.host));
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader(
    'Strict-Transport-Security',
    'max-age=63072000; includeSubDomains; preload'
  );
  res.setHeader('Permissions-Policy', buildPermissionsPolicy(req.path));

  next();
}
