import pino from 'pino';
import type { Request, Response, NextFunction } from 'express';

/**
 * Privacy-preserving structured logger.
 * Redacts and omits all IPs, User-Agents, headers, cookies, bodies, and query parameters.
 */
export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  base: { service: 'w8n' },
  timestamp: pino.stdTimeFunctions.isoTime,
});

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    const routePattern =
      (req.baseUrl || '') +
      (req.route?.path ? String(req.route.path) : req.path.split('?')[0]);

    // Log ONLY method, route pattern, status, and durationMs
    logger.info({
      method: req.method,
      route: routePattern,
      status: res.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
    });
  });

  next();
}
