# Getting Started with w8n

**Domain:** `https://w8n.pw`  
**Owner:** Phireox Technologies Pvt Ltd  

---

## 1. Prerequisites

- **Node.js:** `v22+` or `v24 LTS` (required for native WebCrypto, `CompressionStream`, and `better-sqlite3`).
- **npm:** `v10+`

## 2. Local Development Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the example environment configuration:
   ```bash
   cp .env.example .env
   ```
3. Start the full-stack development server (Express API + Socket.IO + Vite middleware on port `3000`):
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.

## 3. Running Tests, Typechecks & Production Build

- **Run the automated test suite (`node:test`):**
  ```bash
  npm test
  ```
- **Typecheck client and server TypeScript:**
  ```bash
  npm run lint
  ```
- **Build production frontend assets into `dist/`:**
  ```bash
  npm run build
  ```
- **Start the production server:**
  ```bash
  NODE_ENV=production HMAC_RATE_LIMIT_SECRET="$(openssl rand -hex 32)" npm start
  ```
