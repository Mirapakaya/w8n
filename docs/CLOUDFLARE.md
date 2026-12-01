# Cloudflare Edge & DNS Configuration for w8n.pw

**Primary Zone:** `w8n.pw`  
**Owner:** Phireox Technologies Pvt Ltd  

---

## 1. Authoritative DNS Records

| Type | Name | Target | Proxy Status |
| :--- | :--- | :--- | :--- |
| `A` | `@` (`w8n.pw`) | `<OCI_PUBLIC_IPV4>` | **Proxied (Orange Cloud)** |
| `AAAA` | `@` (`w8n.pw`) | `<OCI_PUBLIC_IPV6>` (optional) | **Proxied (Orange Cloud)** |
| `CNAME` | `www` | `w8n.pw` | **Proxied (Orange Cloud)** |

## 2. SSL/TLS & Edge Certificates

- **Encryption Mode:** `Full (strict)` (Caddy on OCI automatically provisions and renews the origin certificate or uses a Cloudflare Origin CA certificate).
- **Minimum TLS Version:** `TLS 1.2` (with `TLS 1.3` enabled).
- **HSTS:** Enabled (`max-age=31536000; includeSubDomains`).

## 3. Caching & Bypass Rules

- **Static Assets (`/assets/*`):** Cache Eligible (immutable hashed Vite bundles).
- **Dynamic API & Ephemeral Reads (`/api/*`, `/g/*`, `/d/*`, `/n/*`, `/l/*`):** **Bypass Cache** (enforced by `Cache-Control: no-store` from origin so burn-after-read notes are never cached at the edge).
