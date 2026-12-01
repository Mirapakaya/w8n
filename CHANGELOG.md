# Changelog

All notable changes to **w8n** (`https://w8n.pw`), operated by **Phireox Technologies Pvt Ltd**, are documented in this file.

## [2.0.0] — 2026-12-01

### Added
- **Mobile-First Dark Design System (`#0D0E10` / `#15171A` / `#1B1E22` / `#E54858`):** Compact 4-item mobile bottom navigation (`Home`, `Tools`, `Transfer`, `Settings`) with safe-area padding on phones (`390×844`) and responsive multi-column desktop layouts (`1440×900`, `1920×1080`).
- **Complete Route & Legal Governance Suite:** Added `/portfolio` (local XSS-escaped single-file HTML Portfolio Maker), `/social` (platform ToS compliance notice with local alternatives), and 9 legal/governance pages (`/privacy`, `/terms`, `/acceptable-use`, `/cookies`, `/retention`, `/security`, `/subprocessors`, `/contact`, `/about`) attributed to **Phireox Technologies Pvt Ltd**.
- **PostgreSQL & OCI Object Storage Adapter:** Added `app/server/db/migrations/001_initial_schema.sql`, `app/server/store/postgresAdapter.ts`, and `/api/openapi.json` OpenAPI 3.1 endpoint.
- **Complete Documentation & Licensing:** Added `LICENSE`, `THIRD_PARTY_NOTICES.md`, `sbom.spdx.json`, and 15 comprehensive guides in `docs/`.

### Security & Removals
- Permanently removed all 19 legacy Telegram storage modules and all covert browser-fingerprinting (`ForensicTracker`, `forensics.js`) modules.
- Removed all unsupported `"zero-knowledge"` marketing claims and AI-themed decorative icons (`Sparkles`), replacing them with verifiable per-tool technical disclosures.
