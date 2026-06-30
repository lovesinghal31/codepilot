# =========================
# PRUNER
# =========================
FROM node:22-alpine AS pruner

RUN corepack enable

WORKDIR /app

COPY . .

RUN pnpm dlx turbo prune web --docker

# =========================
# BUILDER
# =========================
FROM node:22-alpine AS builder

ENV DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres?schema=public
ENV NEXT_PUBLIC_API_URL=http://localhost:8080/api

RUN corepack enable

WORKDIR /app

COPY --from=pruner /app/out/json/ .

RUN pnpm install --frozen-lockfile

COPY --from=pruner /app/out/full/ .

# Prisma generation
# RUN pnpm --filter=@repo/database db:generate

# Build Next.js
RUN pnpm build --filter=web

# =========================
# RUNNER
# =========================
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup -S nextjs
RUN adduser -S nextjs -G nextjs

COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "apps/web/server.js"]