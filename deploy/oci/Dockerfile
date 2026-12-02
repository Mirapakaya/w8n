# Multi-stage production Dockerfile for w8n (watermelon)
# Resource Budget: 0.35 OCPU, 512MB Container RAM, 384MB V8 Heap, 10GB Disk Quota

FROM node:24-alpine AS builder

WORKDIR /build

RUN corepack enable

COPY package*.json pnpm-workspace.yaml ./
COPY packages ./packages
COPY web/package.json ./web/package.json
RUN pnpm install

COPY . .
RUN npm run typecheck && npm run build

FROM node:24-alpine AS runner

WORKDIR /srv/w8n
ENV NODE_ENV=production
ENV PORT=3000
ENV DATA_DIR=/srv/w8n/data
ENV MAX_UPLOAD_BYTES=26214400
ENV MAX_STORAGE_BYTES=10737418240
ENV DEFAULT_EXPIRY_HOURS=96
ENV NODE_OPTIONS="--max-old-space-size=384"

# Create non-root user and persistent data volume directory (SQLite WAL + FilesystemBlobStore)
RUN addgroup -S w8n && adduser -S w8n -G w8n && \
    mkdir -p /srv/w8n/data/blobs && \
    chown -R w8n:w8n /srv/w8n

COPY --from=builder --chown=w8n:w8n /build/package*.json ./
COPY --from=builder --chown=w8n:w8n /build/node_modules ./node_modules
COPY --from=builder --chown=w8n:w8n /build/web/build ./web/build
COPY --from=builder --chown=w8n:w8n /build/app/server ./app/server
COPY --from=builder --chown=w8n:w8n /build/app/src ./app/src
COPY --from=builder --chown=w8n:w8n /build/app/tsconfig.json ./app/tsconfig.json
COPY --from=builder --chown=w8n:w8n /build/app/ambient.d.ts ./app/ambient.d.ts

USER w8n
EXPOSE 3000

HEALTHCHECK --interval=20s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/v1/health || exit 1

CMD ["./node_modules/.bin/tsx", "app/server/index.ts"]
