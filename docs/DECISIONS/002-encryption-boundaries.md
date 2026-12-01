# ADR 002: Honest Per-Tool Encryption Boundaries & URL #Fragment Isolation

- **Status:** Accepted (December 2026)
- **Owner:** Phireox Technologies Pvt Ltd

## Context
Many utility platforms make blanket marketing claims (`"zero-knowledge"`, `"military-grade"`, `"everything is end-to-end encrypted"`) even when certain features (such as URL shorteners or inbound disposable email) necessarily process plaintext on the server.

## Decision
1. Eliminate the marketing phrase `"zero-knowledge"` across the entire application, documentation, and API error messages.
2. Badge every tool with its exact technical posture:
   - `E2EE #fragment` (WebCrypto `AES-256-GCM` with 256-bit key in URL `#fragment` after `W8NZ` Gzip compression) for Ghost Note, Warp Share (default mode), and Text Drop (encrypted mode).
   - `PBKDF2 AES-GCM` (100,000 iterations in browser memory) for Secret Chat.
   - `Local CSPRNG` / `Local Render` / `100% Browser` / `Local Export` for Key Gen, QR Maker, File Converter, and Portfolio Maker.
   - `Not E2EE (Plaintext)` / `SSRF Hardened` / `Live Canvas` / `Local + 96h Share` for Burner Mail, Trim Link, Whiteboard, Voice Memo, and Screen Rec.
3. Enforce a server-side reject-on-key-leak guard (`hasZeroKnowledgeViolation`) that returns HTTP 400 if any request to an encrypted endpoint includes `key`, `secret`, `passphrase`, or `plaintext`.

## Consequences
- Users receive verifiable, accurate information before entering sensitive data into any tool.
