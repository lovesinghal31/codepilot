# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

# -------------------------
# Pruner
# -------------------------
FROM base AS pruner

WORKDIR /app

COPY . .

RUN pnpm dlx turbo prune docs --docker

# -------------------------
# Installer
# -------------------------
FROM base AS installer

WORKDIR /app

COPY --from=pruner /app/out/json/ .

RUN pnpm install --frozen-lockfile

COPY --from=pruner /app/out/full/ .

RUN pnpm turbo build --filter=docs

# -------------------------
# Runner
# -------------------------
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

RUN addgroup -S nextjs && adduser -S nextjs -G nextjs

USER nextjs

COPY --from=installer /app/apps/docs/.next/standalone ./
COPY --from=installer /app/apps/docs/.next/static ./apps/docs/.next/static

EXPOSE 3001

ENV PORT=3001

CMD ["node", "apps/docs/server.js"]