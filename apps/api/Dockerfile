# =========================
# PRUNER
# =========================
FROM node:22-alpine AS pruner

RUN corepack enable

WORKDIR /app

COPY . .

RUN pnpm dlx turbo prune api --docker

# =========================
# BUILDER
# =========================
FROM node:22-alpine AS builder

ENV DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres?schema=public

RUN corepack enable

WORKDIR /app

COPY --from=pruner /app/out/json/ .

RUN pnpm install --frozen-lockfile

COPY --from=pruner /app/out/full/ .

# Generate Prisma Client
# RUN pnpm --filter=@repo/db db:generate

# Build API and dependencies
RUN pnpm build --filter=api

# Remove dev dependencies
# ENV CI=true
# RUN pnpm prune --prod
# =========================
# RUNNER
# =========================
FROM node:22-alpine AS runner

RUN corepack enable

WORKDIR /app

ENV NODE_ENV=production

RUN addgroup -S nodejs
RUN adduser -S apiuser -G nodejs

COPY --from=builder /app .

# Create logs directory for pino file transport (production mode)
RUN mkdir -p /app/logs && chown apiuser:nodejs /app/logs

USER apiuser

EXPOSE 8080

CMD ["node", "apps/api/dist/index.js"]