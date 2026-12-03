# Multi-stage production Dockerfile for w8n (watermelon)
# Target: linux/amd64, 0.35 OCPU, 512MB Container RAM, 384MB V8 Heap, 10GB Disk Quota

FROM --platform=linux/amd64 node:24-alpine AS deps

WORKDIR /build

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages ./packages
COPY web/package.json ./web/package.json

RUN pnpm install --frozen-lockfile

FROM --platform=linux/amd64 deps AS build

COPY . .

RUN pnpm run typecheck && \
    pnpm run build && \
    pnpm prune --prod

FROM --platform=linux/amd64 node:24-alpine AS runtime

ARG GIT_SHA=dev
ARG BUILD_DATE=unknown

LABEL org.opencontainers.image.title="w8n" \
      org.opencontainers.image.description="w8n Ephemeral Privacy Utilities — Phireox Technologies Pvt Ltd" \
      org.opencontainers.image.revision="${GIT_SHA}" \
      org.opencontainers.image.created="${BUILD_DATE}" \
      org.opencontainers.image.source="https://w8n.pw"

RUN apk add --no-cache tini

WORKDIR /srv/w8n
ENV NODE_ENV=production
ENV PORT=3000
ENV DATA_DIR=/srv/w8n/data
ENV MAX_UPLOAD_BYTES=26214400
ENV MAX_STORAGE_BYTES=10737418240
ENV DEFAULT_EXPIRY_HOURS=96
ENV NODE_OPTIONS="--max-old-space-size=384"

RUN addgroup -S w8n && adduser -S w8n -G w8n && \
    mkdir -p /srv/w8n/data/blobs /opt/w8n-deploy && \
    chown -R w8n:w8n /srv/w8n

COPY --from=build --chown=w8n:w8n /build/package.json ./
COPY --from=build --chown=w8n:w8n /build/node_modules ./node_modules
COPY --from=build --chown=w8n:w8n /build/packages ./packages
COPY --from=build --chown=w8n:w8n /build/web/build ./web/build
COPY --from=build --chown=w8n:w8n /build/app/server ./app/server
COPY --from=build --chown=w8n:w8n /build/app/tsconfig.json ./app/tsconfig.json
COPY --from=build /build/deploy/oci/compose.prod.yaml /opt/w8n-deploy/compose.prod.yaml
COPY --from=build /build/deploy/oci/Caddyfile /opt/w8n-deploy/Caddyfile
COPY --from=build /build/deploy/oci/w8n-deploy /opt/w8n-deploy/w8n-deploy
COPY --from=build /build/deploy/oci/w8n-deploy.service /opt/w8n-deploy/w8n-deploy.service
COPY --from=build /build/deploy/oci/w8n-deploy.timer /opt/w8n-deploy/w8n-deploy.timer
COPY --from=build /build/deploy/oci/w8n-deploy.logrotate /opt/w8n-deploy/w8n-deploy.logrotate

USER w8n
EXPOSE 3000

HEALTHCHECK --interval=20s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/v1/health || exit 1

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["./node_modules/.bin/tsx", "app/server/index.ts"]
