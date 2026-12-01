# ADR 003: Oracle Cloud Infrastructure (OCI) + Cloudflare Edge Topology

- **Status:** Accepted (December 2026)
- **Owner:** Phireox Technologies Pvt Ltd

## Context
`https://w8n.pw` uses Cloudflare for authoritative DNS, TLS edge protection, and optional Turnstile abuse mitigation, backed by Oracle Cloud Infrastructure compute.

## Decision
1. Serve the frontend SPA and `/api/v1/*` routes from the same origin (`https://w8n.pw`) behind Caddy 2 with `output discard` access logging.
2. Disable CORS (`cors: { origin: false }`) and enforce `default-src 'none'` with per-request cryptographic CSP nonces.
3. Configure `Cache-Control: no-store` on all dynamic API and burn-after-read endpoints so Cloudflare never caches ephemeral payloads at the edge.

## Consequences
- Zero cross-origin preflight overhead, strict browser CSP isolation, and zero edge caching of burn-after-read secrets.
