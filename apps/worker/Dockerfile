# =========================
# PRUNER
# =========================
FROM node:22-alpine AS pruner

RUN corepack enable

WORKDIR /app

COPY . .

RUN pnpm dlx turbo prune worker --docker

# =========================
# BUILDER
# =========================
FROM node:22-alpine AS builder

ENV DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres?schema=public

RUN apk add --no-cache git

RUN corepack enable

WORKDIR /app

COPY --from=pruner /app/out/json/ .

RUN pnpm install --frozen-lockfile

COPY --from=pruner /app/out/full/ .

# Generate Prisma Client
# RUN pnpm --filter=@repo/db db:generate

# Build worker and dependencies
RUN pnpm build --filter=worker

# =========================
# RUNNER
# =========================
FROM node:22-alpine AS runner

RUN apk add --no-cache git

WORKDIR /app

ENV NODE_ENV=production

RUN addgroup -S nodejs
RUN adduser -S workeruser -G nodejs

COPY --from=builder /app .

# Create logs directory for pino file transport (production mode)
RUN mkdir -p /app/logs && chown workeruser:nodejs /app/logs

USER workeruser

CMD ["node", "apps/worker/dist/index.js"]