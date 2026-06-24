# CodePilot

AI-powered GitHub code review and repository intelligence platform.
Connect your repositories, ingest codebases into vector embeddings, and chat with your code using RAG — all backed by a production-ready monorepo.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)](https://www.prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)](https://docs.docker.com/compose/)
[![pnpm](https://img.shields.io/badge/pnpm-10-F69220?logo=pnpm)](https://pnpm.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## Key Features

- **GitHub App Integration** — OAuth login, webhook-driven PR reviews, installation management
- **Repository Ingestion** — Clone repos, parse files, chunk code by AST (functions, classes, components), generate vector embeddings
- **Semantic Code Search** — Query codebases using natural language via pgvector similarity search
- **RAG Chat** — Retrieve relevant code chunks and generate context-aware AI responses with Ollama
- **AI Code Review** — Automated pull request reviews triggered by GitHub webhooks
- **Repository Intelligence** — Auto-generated overviews, architecture summaries, and health scores
- **Async Job Processing** — BullMQ workers for ingestion, embedding, and review pipelines
- **Incremental Sync** — Re-ingest only changed files on new commits

---

## Architecture Overview

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Next.js    │────▶│  Express API │────▶│   Worker     │
│   Frontend   │     │   (REST)     │     │  (BullMQ)    │
└──────────────┘     └──────┬───────┘     └──────┬───────┘
                           │                     │
                    ┌──────┴───────┐      ┌──────┴───────┐
                    │  PostgreSQL  │      │    Ollama     │
                    │  + pgvector  │      │   (LLM)      │
                    └──────────────┘      └──────────────┘
                    ┌──────────────┐
                    │    Redis     │
                    │  (BullMQ)    │
                    └──────────────┘
```

**Request flow:**

1. User connects a GitHub repo via the dashboard
2. API enqueues an ingestion job to BullMQ (Redis)
3. Worker clones the repo, parses files, chunks code using AST analysis (ts-morph)
4. Each chunk is embedded via Ollama (`nomic-embed-text`) and stored in PostgreSQL with pgvector
5. User queries are embedded, matched against stored vectors, and fed to Ollama for RAG responses
6. GitHub webhooks trigger automated PR reviews using the same retrieval pipeline

---

## Tech Stack

| Layer           | Technology                                       |
| --------------- | ------------------------------------------------ |
| Frontend        | Next.js 16, React 19, Tailwind CSS, shadcn/ui    |
| API Server      | Express 5, TypeScript, Zod validation            |
| Database        | PostgreSQL 18 + pgvector, Prisma 7 ORM           |
| Queue           | BullMQ + Redis                                   |
| AI / Embeddings | Ollama (qwen2.5-coder, nomic-embed-text)         |
| GitHub          | Octokit, GitHub App (webhooks, OAuth, REST API)   |
| Worker          | BullMQ consumers, ts-morph (AST parsing)         |
| Email           | Resend                                           |
| Monorepo        | Turborepo, pnpm workspaces                       |
| Logging         | Pino                                             |
| Containerization| Docker, Docker Compose                           |

---

## Monorepo Structure

```
codepilot/
├── apps/
│   ├── api/                # Express REST API
│   │   ├── src/
│   │   │   ├── modules/    # auth, ai, github, repository, user
│   │   │   ├── queue/      # BullMQ producers
│   │   │   ├── routes/     # Route definitions
│   │   │   ├── middlewares/ # auth, rate-limit, error-handler, logger
│   │   │   └── jobs/       # Scheduled cron jobs
│   │   └── Dockerfile
│   ├── web/                # Next.js 16 frontend
│   │   ├── app/            # App Router (dashboard, marketing pages)
│   │   ├── components/     # React components
│   │   ├── hooks/          # Custom hooks
│   │   ├── store/          # Zustand state management
│   │   ├── providers/      # Context providers
│   │   └── Dockerfile
│   └── worker/             # Background job processor
│       ├── src/
│       │   ├── infrastructure/  # BullMQ consumers & processors
│       │   ├── service/         # ai, github, repository, email
│       │   └── internal-queue/  # Internal job orchestration
│       └── Dockerfile
├── packages/
│   ├── database/           # Prisma schema, migrations, client (@repo/db)
│   ├── shared/             # Shared types, schemas, constants (@repo/shared)
│   ├── ui/                 # Reusable React components (@repo/ui)
│   ├── eslint-config/      # Shared ESLint config
│   └── typescript-config/  # Shared TypeScript config
├── docker-compose.yml      # Dev services (Postgres, Redis)
├── docker-compose.prod.yml # Full production stack
├── turbo.json
└── pnpm-workspace.yaml
```

---

## Prerequisites

- **Node.js** ≥ 20
- **pnpm** ≥ 10
- **Docker** & **Docker Compose**
- **Ollama** running locally with required models
- **GitHub App** configured (for OAuth & webhooks)

---

## Environment Variables

The project uses per-service env files. Copy and configure each:

### Root `.env` — Docker Compose services

| Variable            | Description                | Example                |
| ------------------- | -------------------------- | ---------------------- |
| `POSTGRES_USER`     | PostgreSQL username        | `codepilot`            |
| `POSTGRES_PASSWORD` | PostgreSQL password        | `codepilot`            |
| `POSTGRES_DB`       | PostgreSQL database name   | `codepilot`            |
| `REDIS_HOST`        | Redis hostname             | `localhost`            |
| `REDIS_PORT`        | Redis port                 | `6379`                 |

### `.env.api` — API Server

| Variable               | Description                     | Example                                       |
| ---------------------- | ------------------------------- | --------------------------------------------- |
| `NODE_ENV`             | Environment                     | `development`                                 |
| `PORT`                 | API server port                 | `8080`                                        |
| `DATABASE_URL`         | PostgreSQL connection string    | `postgresql://user:pass@localhost:5432/codepilot` |
| `REDIS_HOST`           | Redis host                      | `localhost`                                   |
| `ACCESS_TOKEN_SECRET`  | JWT access token secret         | (generate a secure random string)             |
| `REFRESH_TOKEN_SECRET` | JWT refresh token secret        | (generate a secure random string)             |
| `ENCRYPTION_SECRET`    | 256-bit hex key for encryption  | (generate with `openssl rand -hex 32`)        |
| `SESSION_SECRET`       | Session signing secret          | (generate a secure random string)             |
| `GITHUB_CLIENT_ID`     | GitHub OAuth App client ID      | `Iv23li...`                                   |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App client secret  | `fbc6b9...`                                   |
| `GITHUB_APP_ID`        | GitHub App ID                   | `4106749`                                     |
| `GITHUB_WEBHOOK_SECRET`| Webhook signature secret        | (generate with `openssl rand -hex 32`)        |
| `GITHUB_PRIVATE_KEY`   | GitHub App RSA private key      | `-----BEGIN RSA PRIVATE KEY-----\n...`        |
| `OLLAMA_URL`           | Ollama API endpoint             | `http://localhost:11434`                      |
| `OLLAMA_CHAT_MODEL`    | Model for chat/code review      | `qwen2.5-coder:3b`                           |
| `OLLAMA_EMBED_MODEL`   | Model for embeddings            | `nomic-embed-text`                            |
| `FRONTEND_URL`         | Frontend origin for CORS        | `http://localhost:3000`                       |

### `.env.worker` — Worker

Same database, Redis, Ollama, and encryption variables as the API.

### `.env.web` — Frontend

| Variable                        | Description        | Example                        |
| ------------------------------- | ------------------ | ------------------------------ |
| `NEXT_PUBLIC_API_URL`           | Backend API URL    | `http://localhost:8080/api`    |
| `NEXT_PUBLIC_SESSION_COOKIE_NAME`| Session cookie key | `codepilot_session`            |

---

## Local Development Setup

### 1. Clone and install

```bash
git clone https://github.com/your-org/codepilot.git
cd codepilot
pnpm install
```

### 2. Start infrastructure

```bash
docker compose up -d
```

This starts **PostgreSQL** (pgvector/pgvector:pg18) and **Redis Stack**.

### 3. Start Ollama and pull models

```bash
ollama pull nomic-embed-text
ollama pull qwen2.5-coder:3b
ollama pull qwen2.5:7b
```

### 4. Configure environment

```bash
# Copy and edit each env file
cp .env.api .env.api.local   # adjust DATABASE_URL host to localhost
cp .env.worker .env.worker.local
cp .env.web .env.web.local
```

### 5. Run database migrations

```bash
pnpm --filter @repo/db run db:generate
pnpm --filter @repo/db run db:migrate
```

### 6. Start all services

```bash
pnpm dev
```

This starts the API (`:8080`), web app (`:3000`), and worker concurrently via Turborepo.

---

## Docker Setup

### Development (infrastructure only)

```bash
docker compose up -d          # Postgres + Redis
pnpm dev                      # Run apps locally
```

### Production (full stack)

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

This builds and runs all services:

| Service    | Container              | Port   |
| ---------- | ---------------------- | ------ |
| PostgreSQL | `codepilot_postgres`   | `5432` |
| Redis      | `codepilot_redis`      | `6379` |
| API        | `codepilot_api`        | `8080` |
| Worker     | `codepilot_worker`     | —      |
| Web        | `codepilot_web`        | `3000` |

---

## Database & Migrations

The Prisma schema lives in `packages/database/prisma/schema.prisma`.

```bash
# Generate Prisma client
pnpm --filter @repo/db run db:generate

# Create and apply a migration
pnpm --filter @repo/db run db:migrate

# Deploy migrations (production, no prompts)
pnpm --filter @repo/db run db:deploy

# Open Prisma Studio
pnpm --filter @repo/db run db:studio
```

**Key models:** `User`, `Account`, `Session`, `Repository`, `RepositoryIngestion`, `RepositoryFile`, `CodeChunk`, `CodeEmbedding`, `RepositoryOverview`, `RepositoryHealth`, `GithubInstallation`, `PullRequest`, `PullRequestReview`

---

## Queue Workers

BullMQ manages async job processing between the API and worker.

### Producer (API)

The API enqueues jobs when a user connects a repository or a webhook fires:

- `GithubRepositoryProducer.ingest()` — Full repository ingestion
- `GithubRepositoryProducer.incrementalIngest()` — Delta sync on new commits
- Bulk ingestion via `ingestBulk()` for multi-repo onboarding

### Consumer (Worker)

The worker processes jobs with concurrency control:

- **`INGEST`** — Clone → parse → chunk → embed → store
- **`INCREMENTAL_INGEST`** — Diff-based re-ingestion for changed files

Jobs include retry logic, priority queuing, and stall detection.

---

## AI & Embeddings Pipeline

### Ingestion Flow

```
Clone Repo → Scan Files → Parse AST → Chunk Code → Generate Embeddings → Store in pgvector
```

1. **Clone** — `simple-git` clones the repo via GitHub installation token
2. **Parse** — Files are scanned and filtered by language (TS, JS, Markdown, JSON)
3. **Chunk** — `ts-morph` performs AST-aware chunking (functions, classes, components, hooks, types, exports). Fallback chunker handles non-TS files. Markdown gets section-based chunking.
4. **Embed** — Each chunk is embedded using Ollama's `nomic-embed-text` model (768-dimensional vectors)
5. **Store** — Vectors are stored in PostgreSQL via pgvector with HNSW indexing

### RAG Chat

1. User query is embedded using the same embedding model
2. pgvector performs cosine similarity search to retrieve relevant code chunks
3. Retrieved chunks + query are fed to Ollama (`qwen2.5-coder:3b`) for response generation

### Repository Intelligence

- **Overview** — Auto-generated summary, architecture description, tech stack, main modules, patterns, and entry points (via `qwen2.5:7b`)
- **Health Score** — Strengths, issues, and recommendations scored by AI analysis

---

## GitHub Integration

CodePilot operates as a **GitHub App** with the following capabilities:

- **OAuth Login** — Users authenticate via GitHub OAuth flow
- **App Installation** — Users install the GitHub App to grant repo access
- **Webhook Events** — Listens for `push` (incremental sync), `pull_request` (AI review), and `installation` events
- **PR Review** — On PR open/update, the worker generates an AI-powered code review and posts it as a GitHub review comment

### Setup

1. Create a GitHub App at [github.com/settings/apps](https://github.com/settings/apps)
2. Set the webhook URL to `https://your-domain.com/webhooks/github`
3. Required permissions: repository contents (read), pull requests (read/write), metadata (read)
4. Subscribe to events: `push`, `pull_request`, `installation`
5. Generate a private key and add it to your environment config

---

## Available Commands

```bash
# Development
pnpm dev                          # Start all apps (API + Web + Worker)
pnpm build                        # Build all packages and apps
pnpm lint                         # Lint all packages
pnpm format                       # Format with Prettier
pnpm typecheck                    # TypeScript type checking

# Database (from root)
pnpm --filter @repo/db run db:generate   # Generate Prisma client
pnpm --filter @repo/db run db:migrate    # Run migrations
pnpm --filter @repo/db run db:deploy     # Deploy migrations (prod)
pnpm --filter @repo/db run db:studio     # Open Prisma Studio

# Run a specific app
pnpm --filter api run dev         # API only
pnpm --filter web run dev         # Frontend only
pnpm --filter worker run dev      # Worker only

# Docker
docker compose up -d              # Start dev infrastructure
docker compose -f docker-compose.prod.yml up -d --build  # Full prod stack
```

---

## Deployment Notes

- All apps have production **Dockerfiles** and are orchestrated via `docker-compose.prod.yml`
- The API and worker containers point Redis/Postgres hosts to Docker service names (`postgres`, `redis-stack`)
- Ollama must be accessible from containers — use `host.docker.internal:11434` on Docker Desktop
- Database migrations should be run via `pnpm --filter @repo/db run db:deploy` before starting services
- Environment files: `.env.api`, `.env.worker`, `.env.web` are loaded by each container via `env_file`

---

## Future Roadmap

- [ ] Multi-language AST parsing (Python, Go, Rust)
- [ ] Streaming chat responses (SSE)
- [ ] Repository diff visualization
- [ ] Scheduled re-ingestion cron
- [ ] Fine-grained GitHub permissions per repository
- [ ] Support for GitLab and Bitbucket providers
- [ ] Embedding model hot-swapping
- [ ] Admin dashboard with queue monitoring
- [ ] Rate-limited public API with API keys

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Commit with conventional commits (`git commit -m 'feat: add feature'`)
4. Push to your fork and open a Pull Request

Please ensure `pnpm lint` and `pnpm typecheck` pass before submitting.

---

## License

MIT
