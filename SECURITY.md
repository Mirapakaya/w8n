# Security Policy — w8n (watermelon)

## Supported Versions

| Version | Supported | Architecture |
| :--- | :--- | :--- |
| `2.0.x` (`w8n`) | ✅ Yes | Strict TypeScript, Pre-E2EE Gzip + WebCrypto `AES-256-GCM` (`#fragment`), SQLite WAL + `FilesystemBlobStore`, zero-IP HMAC rate limiting |
| `1.0.x` (`kac` / `TusKac`) | ❌ No | Deprecated; contained hardcoded Telegram bot tokens and client fingerprinting |

## Non-Negotiable Security & Privacy Controls

1. **Zero-Knowledge E2EE & Key Isolation**:
   - Plaintext in **Ghost Note**, **Warp Share (E2EE)**, and **Text Drop (E2EE)** is compressed (`CompressionStream('gzip')`) and encrypted (`AES-256-GCM`) in browser RAM.
   - The 256-bit key resides exclusively in the URL `#fragment`. Server endpoints enforce `hasZeroKnowledgeViolation` and reject any payload containing `key`, `secret`, `secretKey`, `passphrase`, `password`, or `plaintext`.
2. **Honest Non-E2EE Labeling**:
   - **Burner Mail** receives plaintext email and is explicitly labeled `Not E2EE (Plaintext)` in both the UI and API responses (`e2ee: false`).
3. **Zero Telemetry & Zero IP Persistence**:
   - Request logs (`app/server/middleware/logger.ts`) record only `{ method, route, status, durationMs }`.
   - Rate limiting (`app/server/middleware/rateLimit.ts`) derives hourly-rotating blind HMAC-SHA256 buckets in RAM only.
   - Caddy (`deploy/oci/Caddyfile`) discards all HTTP access logs (`log { output discard }`).
4. **Strict Per-Request Nonce CSP & Route-Aware Permissions-Policy**:
   - Every response sets a fresh 128-bit CSPRNG `cspNonce` (`default-src 'none'; script-src 'self' 'nonce-...' 'wasm-unsafe-eval' https://challenges.cloudflare.com`), `COOP: same-origin`, `CORP: same-origin`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, and 2-year `HSTS`.
   - `Permissions-Policy` denies all hardware features globally and enables `camera=(self), microphone=(self), display-capture=(self)` only on `/meet`, `/voice`, and `/screen`.
5. **Secret Hygiene**:
   - `.gitleaks.toml`, `.husky/pre-commit`, `.github/workflows/ci.yml`, and `app/tests/w8n.test.ts` scan for Telegram bot tokens and private keys on every test run.

## Reporting a Vulnerability

Do not open a public GitHub issue for security vulnerabilities. Submit a private advisory via GitHub Security Advisories or contact the address listed in `/.well-known/security.txt`.
