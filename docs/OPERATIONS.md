# Operations & Incident Runbook

**Primary Domain:** `https://w8n.pw`  
**Owner:** Phireox Technologies Pvt Ltd  

---

## 1. Health & Telemetry Monitoring

- **Health Endpoint:** `GET https://w8n.pw/api/v1/health`
  - Verify `status: "ok"`, `memoryRssMb < 450`, and `blobBytesUsed < blobQuotaBytes`.
- **Container Logs:**
  ```bash
  docker compose -f deploy/oci/docker-compose.yml logs -f --tail=100 w8n-app
  ```
  *(Note: Pino logs record request method, route pattern, HTTP status, and duration in milliseconds. Visitor IP addresses and URL `#fragment` keys are never logged.)*

## 2. Handling Abuse or Phishing Takedowns

To immediately purge an abusive short link, paste, or file share code (`<CODE>`):
```bash
docker compose -f deploy/oci/docker-compose.yml exec w8n-app \
  node -e '
    const Database = require("better-sqlite3");
    const db = new Database("/app/data/w8n.sqlite");
    const info = db.prepare("DELETE FROM kv_store WHERE key = ?").run(process.argv[1]);
    console.log("Purged rows:", info.changes);
  ' "<CODE>"
```

## 3. Rotating the Rate-Limit HMAC Secret

1. Generate a new 64-character hex secret: `openssl rand -hex 32`
2. Update `HMAC_RATE_LIMIT_SECRET` in `/opt/w8n/.env`.
3. Restart `w8n-app`:
   ```bash
   docker compose -f deploy/oci/docker-compose.yml up -d w8n-app
   ```
