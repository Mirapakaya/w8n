# Deploying w8n on Oracle Cloud Infrastructure (OCI)

**Primary Domain:** `https://w8n.pw`  
**Owner:** Phireox Technologies Pvt Ltd  

---

## 1. Target Compute Profile

w8n is engineered to run comfortably within a 5–10% slice of an Oracle Cloud Always Free Ampere A1 pool (or a single `VM.Standard.E2.1.Micro` instance):
- **CPU Cap:** `0.35` OCPU (`cpus: 0.35` in `deploy/oci/docker-compose.yml`)
- **Memory Cap:** `512 MB` container limit (`--max-old-space-size=384` V8 heap cap in `deploy/oci/Dockerfile`)
- **Ephemeral Disk Quota:** `10 GB` (`MAX_STORAGE_BYTES=10737418240`) with automatic 85% high-water-mark eviction.

## 2. Deployment Steps

1. SSH into your existing Oracle Cloud Ubuntu 24.04 instance and clone the connected repository:
   ```bash
   git clone https://github.com/Mirapakaya/w8n.git /opt/w8n
   cd /opt/w8n
   ```
2. Generate your production `.env` file:
   ```bash
   cp .env.example .env
   sed -i "s/replace-with-64-hex-char-random-secret-in-production/$(openssl rand -hex 32)/" .env
   ```
3. Launch the hardened Docker Compose stack (`w8n-app` + `Caddy 2`):
   ```bash
   docker compose -f deploy/oci/docker-compose.yml --env-file .env up -d --build
   ```
4. Verify the health endpoint:
   ```bash
   curl -sS http://127.0.0.1:3000/api/v1/health
   ```
