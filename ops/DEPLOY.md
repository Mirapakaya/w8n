# w8n Production Deployment Runbook

## 1. How a Deploy Works

- **Zero server builds**: The production server (`w8n-watermelon`, `x86_64`) never runs `git`, `pnpm`, `npm`, or `docker build`.
- **CI Build & Push**: Every push to `main` runs `.github/workflows/image.yml`. Once `verify` (`check:branding`, `typecheck`, `test`, `build`, and `check-large-files.sh`) passes, GitHub Actions builds `deploy/oci/Dockerfile` for `linux/amd64` and pushes `ghcr.io/<owner>/<repo>:latest` and `:sha-<short>`.
- **Server Poll & Atomic Promotion**: On the server, `w8n-deploy.timer` triggers `/usr/local/bin/w8n-deploy` every 2 minutes:
  1. Acquires `/run/w8n-deploy.lock` via `flock`.
  2. Pulls `$GHCR_IMAGE:latest` and compares the image digest/ID against `/srv/w8n/state/current-id` and `/srv/w8n/state/bad-ids`.
  3. Extracts `/opt/w8n-deploy/.` (`compose.prod.yaml`, `Caddyfile`, systemd units, logrotate) from the new image into `/srv/w8n/deploy-new/`.
  4. Tags the currently running image as `$GHCR_IMAGE:previous`.
  5. Starts the updated stack with `docker compose -p $COMPOSE_PROJECT --env-file /srv/w8n/.env -f /srv/w8n/deploy-new/compose.prod.yaml up -d --remove-orphans --pull never`.
  6. Polls `w8n-app` Docker health status (`/api/v1/health`) for up to 120 seconds.
  7. On `healthy`, promotes `deploy-new` to `deploy-current`, records `current-id`, and prunes dangling images.

## 2. Inspecting Logs

- **Systemd journal**:
  ```bash
  sudo journalctl -u w8n-deploy.service -n 100 --no-pager
  sudo systemctl status w8n-deploy.timer
  ```
- **Deploy log file** (rotated weekly via `/etc/logrotate.d/w8n-deploy`, keeping 4 compressed archives):
  ```bash
  sudo tail -n 100 /var/log/w8n-deploy.log
  ```

## 3. Forcing an Immediate Deploy

To deploy immediately after CI turns green without waiting for the 2-minute timer:

```bash
sudo systemctl start w8n-deploy.service
sudo tail -n 50 /var/log/w8n-deploy.log
```

## 4. Rollback

- **Automatic Rollback**: If a newly pulled image fails to become `healthy` within 120 seconds, `w8n-deploy` records its image ID in `/srv/w8n/state/bad-ids` (so it will not be retried), dumps the last 80 lines of container logs, and automatically restarts `$GHCR_IMAGE:previous` using `/srv/w8n/deploy-current/compose.prod.yaml`.
- **Manual Rollback**:
  ```bash
  sudo systemctl stop w8n-deploy.timer
  source /srv/w8n/deploy.env
  sudo W8N_IMAGE="${GHCR_IMAGE}:previous" docker compose \
    -p "${COMPOSE_PROJECT}" \
    --env-file /srv/w8n/.env \
    -f /srv/w8n/deploy-current/compose.prod.yaml \
    up -d --remove-orphans --pull never
  ```

## 5. When CI Is Red

- If the `verify` job fails in GitHub Actions, the `image` job is skipped and no image is pushed to GHCR. Production remains untouched on the last known good image. Fix the failing check locally with `pnpm run verify && bash scripts/check-large-files.sh`, then push to `main`.

## 6. Architecture Note (`x86_64` vs `arm64`)

- CI builds `platforms: linux/amd64` to match the `x86_64` production VM (`7.0.0-1013-oracle x86_64`).
- If migrating to an `arm64` host in the future, update `platforms: linux/amd64,linux/arm64` in `.github/workflows/image.yml` and remove `--platform=linux/amd64` from `deploy/oci/Dockerfile`.
