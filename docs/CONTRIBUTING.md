# Contributing & Engineering Standards

**Product:** w8n (`https://w8n.pw`)  
**Owner:** Phireox Technologies Pvt Ltd  

---

## 1. Non-Negotiable Code & Messaging Standards

1. **Honest Security Copy:**
   - Never use unsupported marketing phrases such as `"zero-knowledge"`, `"military-grade"`, `"unhackable"`, or blanket `"end-to-end encrypted"` across tools that process plaintext on the server.
   - Describe the exact mechanism (`"Client-Side AES-256-GCM with key in URL #fragment"`, `"PBKDF2-SHA256 in browser memory"`, `"Local Browser Execution"`, or `"Not E2EE (Plaintext)"`).
2. **No AI Patterns or Decorative Slop:**
   - Do not add AI assistants, chatbots, sparkle icons (`Sparkles`), or fake live counters.
3. **Cryptographic Randomness:**
   - Never use `Math.random()` in application code. Use `node:crypto` on the server and `window.crypto.getRandomValues()` in the browser.

## 2. Pre-Commit Verification Checklist

Every pull request must pass all three checks cleanly before merge:
```bash
npm test
npm run lint
npm run build
```
