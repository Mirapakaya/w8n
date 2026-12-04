#!/usr/bin/env bash
set -euo pipefail

# scripts/install-server.sh
# One-time bootstrap script for the w8n production server (w8n-watermelon, Ubuntu 24.04 x86_64).
# Works WITHOUT any repository checkout on the server: pulls the GHCR image, extracts
# /opt/w8n-deploy/., installs /usr/local/bin/w8n-deploy + systemd units + logrotate,
# disables the old /usr/local/bin/w8n-autodeploy.sh, and triggers an initial deploy.

if [ "$(id -u)" -ne 0 ]; then
  echo "ERROR: Run this script as root (sudo bash install-server.sh)" >&2
  exit 1
fi

GHCR_IMAGE="${GHCR_IMAGE:-}"
if [ -z "${GHCR_IMAGE}" ] && [ -f /srv/w8n/deploy.env ]; then
  # shellcheck disable=SC1091
  source /srv/w8n/deploy.env
fi

if [ -z "${GHCR_IMAGE:-}" ]; then
  echo "ERROR: Set GHCR_IMAGE=ghcr.io/<owner>/<repo> before running install-server.sh" >&2
  exit 1
fi

W8N_DOMAIN="${W8N_DOMAIN:-w8n.pw}"
COMPOSE_PROJECT="${COMPOSE_PROJECT:-oci}"

mkdir -p /srv/w8n/state /srv/w8n/data/blobs /srv/w8n/deploy-current

if [ ! -f /srv/w8n/deploy.env ]; then
  cat >/srv/w8n/deploy.env <<EOF
GHCR_IMAGE=${GHCR_IMAGE}
COMPOSE_PROJECT=${COMPOSE_PROJECT}
HEALTH_TIMEOUT_SEC=120
EOF
  chmod 0600 /srv/w8n/deploy.env
fi

if [ ! -f /srv/w8n/.env ]; then
  SECRET="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
  cat >/srv/w8n/.env <<EOF
NODE_ENV=production
PORT=3000
W8N_DOMAIN=${W8N_DOMAIN}
DATA_DIR=/srv/w8n/data
MAX_UPLOAD_BYTES=26214400
MAX_STORAGE_BYTES=10737418240
DEFAULT_EXPIRY_HOURS=96
POW_BASE_DIFFICULTY=10
POW_TTL_MS=300000
HMAC_RATE_LIMIT_SECRET=${SECRET}
EOF
  chmod 0600 /srv/w8n/.env
fi

if [ -n "${GHCR_TOKEN:-}" ] && [ -n "${GHCR_USER:-}" ]; then
  echo "${GHCR_TOKEN}" | docker login ghcr.io -u "${GHCR_USER}" --password-stdin
fi

echo "[1/5] Pulling ${GHCR_IMAGE}:latest..."
docker pull "${GHCR_IMAGE}:latest"

echo "[2/5] Extracting /opt/w8n-deploy bundle from image..."
TMP_DIR="$(mktemp -d)"
CID="$(docker create "${GHCR_IMAGE}:latest")"
docker cp "${CID}:/opt/w8n-deploy/." "${TMP_DIR}/"
docker rm -f "${CID}" >/dev/null

echo "[3/5] Installing w8n-deploy, systemd units, and logrotate rule..."
install -m 0755 "${TMP_DIR}/w8n-deploy" /usr/local/bin/w8n-deploy
install -m 0644 "${TMP_DIR}/w8n-deploy.service" /etc/systemd/system/w8n-deploy.service
install -m 0644 "${TMP_DIR}/w8n-deploy.timer" /etc/systemd/system/w8n-deploy.timer
install -m 0644 "${TMP_DIR}/w8n-deploy.logrotate" /etc/logrotate.d/w8n-deploy
cp -f "${TMP_DIR}/compose.prod.yaml" /srv/w8n/deploy-current/compose.prod.yaml
cp -f "${TMP_DIR}/Caddyfile" /srv/w8n/deploy-current/Caddyfile
rm -rf "${TMP_DIR}"

echo "[4/5] Disabling legacy on-server build script /usr/local/bin/w8n-autodeploy.sh..."
if [ -f /usr/local/bin/w8n-autodeploy.sh ]; then
  mv -f /usr/local/bin/w8n-autodeploy.sh /usr/local/bin/w8n-autodeploy.sh.disabled
  chmod 0600 /usr/local/bin/w8n-autodeploy.sh.disabled
fi
systemctl disable --now w8n-autodeploy.timer w8n-autodeploy.service >/dev/null 2>&1 || true

echo "[5/5] Enabling w8n-deploy.timer and running first atomic deploy..."
systemctl daemon-reload
systemctl enable --now w8n-deploy.timer
/usr/local/bin/w8n-deploy

echo "w8n zero-build production deployer installed and active."
