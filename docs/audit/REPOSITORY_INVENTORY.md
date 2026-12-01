# Repository Inventory — w8n (Phase 0 Audit)

**Audit Date:** 2026-11-30
**Legacy Package Identity:** `kac` v1.0.0 (`TusKac-b1334cc07942296444f0d57104e5494ccc7f2758`)
**Upgraded Product Identity:** `w8n` (watermelon) v2.0.0
**Target GitHub Repository:** `Mirapakaya/w8n` (branch: `rebuild/w8n-foundation`)

---

## 1. Stack & Runtime Inventory

| Layer | Technology | Version / Config | Notes |
| :--- | :--- | :--- | :--- |
| **Runtime** | Node.js | `>=20` (ESM `"type": "module"`) | Runs unified Express + Socket.IO + Vite middleware in dev (`port 3000`). |
| **Frontend Framework** | React + TypeScript + Vite | React `^18.2.0`, Vite `^5.1.0`, TS `^5.3.3` | SPA rooted in `app/`, built to `dist/`. |
| **Styling** | Tailwind CSS + Custom Tokens | Tailwind v3/CDN + CSS custom properties | Upgraded to dark-first semantic tokens (`#090A0D` canvas, `#F43F5E` watermelon accent). |
| **Backend Server** | Express + Socket.IO | Express `^4.18.2`, Socket.IO `^4.7.4` | Entry point: `app/server/index.js`. |
| **Client Local Cache** | Dexie (IndexedDB) | `^3.2.4` | Non-authoritative local history cache (`app/services/db.ts`) with 1-click export/wipe. |
| **Legacy Persistence (Replaced)** | Telegram Bot API (`tgIndex`, `TgUpload`) | 7 bots + 7 channels | **Deprecated & Removed from production path** due to exposed tokens and architectural unsuitability. |
| **Target Persistence** | PostgreSQL + Persistent Volume / OCI Object Storage | `db/migrations/001_initial_schema.sql` + `app/server/storage/` | Repository pattern + blob storage adapter supporting atomic local persistent volume and OCI Object Storage. |

## 2. Directory Structure

- `/app` — Frontend React/TypeScript SPA (`pages/`, `components/`, `context/`, `services/`, `lib/`) and Backend server (`app/server/`).
- `/app/server` — Express routes (`routes/`), storage repositories (`storage/`), security middleware (`middleware/`), and background expiry reaper (`services/reaper.js`).
- `/db/migrations` — Forward & rollback SQL migrations for PostgreSQL production deployment.
- `/deploy/oci` — Oracle Cloud Infrastructure (OCI) Terraform/OpenTofu, Docker Compose, and Caddy reverse-proxy configurations.
- `/docs` — Comprehensive audit, architecture, security, design system, deployment, and operations documentation.
