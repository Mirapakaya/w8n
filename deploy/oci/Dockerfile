# Multi-stage production Dockerfile for w8n (watermelon)
FROM node:22-alpine AS builder

WORKDIR /build

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:22-alpine AS runner

WORKDIR /srv/w8n
ENV NODE_ENV=production
ENV PORT=3000
ENV W8N_DATA_DIR=/srv/w8n/data

# Create non-root user and persistent data volume directory
RUN addgroup -S w8n && adduser -S w8n -G w8n && \
    mkdir -p /srv/w8n/data/storage && \
    chown -R w8n:w8n /srv/w8n

COPY --from=builder --chown=w8n:w8n /build/package*.json ./
COPY --from=builder --chown=w8n:w8n /build/node_modules ./node_modules
COPY --from=builder --chown=w8n:w8n /build/dist ./dist
COPY --from=builder --chown=w8n:w8n /build/app/server ./app/server

USER w8n
EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/v1/health || exit 1

CMD ["node", "app/server/index.js"]
