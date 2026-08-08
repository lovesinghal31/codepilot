# CodePilot

> **An AI-powered GitHub repository analysis and codebase chat platform.**

CodePilot allows developers to connect a GitHub repository, ingest and understand its codebase, and interact with it through an AI-powered conversational interface.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)](https://www.prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)](https://docs.docker.com/compose/)
[![pnpm](https://img.shields.io/badge/pnpm-10-F69220?logo=pnpm)](https://pnpm.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)

[PROJECT LOGO PLACEHOLDER]
[DEMO SCREENSHOT PLACEHOLDER]

---

## Overview

CodePilot bridges the gap between static repositories and interactive AI. By cloning and semantically parsing your code, it transforms raw files into a searchable, conversational knowledge base.

Developers can use CodePilot to instantly understand new codebases, query architectural decisions, and perform deep semantic searches—all powered by local LLMs via Ollama, ensuring your code remains private and secure.

---

## Features

- **GitHub Integration**: Connect repositories via a dedicated GitHub App with OAuth and webhook support.
- **Repository Ingestion**: Automated cloning and deep parsing of source files using `ts-morph` and `tree-sitter`.
- **Intelligent Code Chunking**: AST-aware chunking for functions, classes, components, and types.
- **Vector Embeddings**: Native support for generating and storing 768-dimensional code embeddings.
- **PostgreSQL + pgvector**: Efficient vector storage and cosine similarity search using HNSW indexing.
- **Retrieval-Augmented Generation (RAG)**: Context-aware AI responses grounded in your actual source code.
- **Repository-Aware AI Conversations**: Chat with your codebase, preserving conversation history and context.
- **Background Processing**: Robust, concurrent job processing using BullMQ and a dedicated worker service.
- **Redis-Backed Infrastructure**: Reliable job queues and caching mechanism.
- **Local AI Support**: Fully integrated with Ollama for running models like `qwen2.5-coder` and `nomic-embed-text` locally.
- **Automated AI Code Review**: Automated pull request reviews triggered directly by GitHub webhooks.
- **Dockerized Environment**: Ready-to-use Docker Compose configurations for both development and production.

---

## Tech Stack

| Layer | Technology | Description |
| --- | --- | --- |
| **Frontend** | Next.js 16 / React 19 / TypeScript | App Router frontend with Tailwind CSS and Zustand state management. |
| **Backend** | Node.js / Express 5 / TypeScript | RESTful API server handling authentication, webhooks, and job enqueuing. |
| **Database** | PostgreSQL 18 | Primary relational database for application state. |
| **Vector Search** | pgvector | PostgreSQL extension for storing and querying high-dimensional vectors. |
| **ORM** | Prisma 7 | Type-safe database access and schema migrations. |
| **Queue** | BullMQ | Redis-based queue for orchestrating heavy background tasks. |
| **Cache / Queue Backend** | Redis | In-memory data structure store backing the BullMQ infrastructure. |
| **AI** | Ollama | Local LLM runner for embedding generation and conversational AI. |
| **Repository Provider** | GitHub | First-class integration via GitHub Apps (OAuth, Webhooks, API). |
| **Parsing** | ts-morph & tree-sitter | Advanced AST-based code parsing for intelligent chunking. |
| **Infrastructure** | Docker | Containerized services for reliable deployment. |
| **Monorepo** | Turborepo & pnpm | High-performance build system and workspace management. |

---

## How It Works

CodePilot's architecture is designed around a robust ingestion and retrieval pipeline:

```text
GitHub Repository
       ↓
Repository Import (via GitHub App)
       ↓
Clone / Ingestion (BullMQ Worker)
       ↓
Parse Source Files (ts-morph / tree-sitter)
       ↓
Chunk Code (Functions, Classes, Components)
       ↓
Generate Embeddings (Ollama: nomic-embed-text)
       ↓
Store in PostgreSQL + pgvector
       ↓
User asks a question via Chat
       ↓
Retrieve relevant code chunks (Cosine Similarity)
       ↓
RAG Context
       ↓
AI Model (Ollama: qwen2.5-coder)
       ↓
Context-Aware AI Response
```

---

## Repository Structure

The project is structured as a modern pnpm/Turborepo monorepo:

```text
codepilot/
├── apps/
│   ├── api/             # Express REST API (auth, webhooks, queue producers)
│   ├── web/             # Next.js frontend application
│   └── worker/          # BullMQ background worker (ingestion, embeddings, PR reviews)
├── packages/
│   ├── database/        # Prisma schema, migrations, and generated client (@repo/db)
│   ├── shared/          # Shared types, Zod schemas, and utilities (@repo/shared)
│   ├── ui/              # Reusable React components (@repo/ui)
│   ├── eslint-config/   # Shared ESLint configurations
│   └── typescript-config/ # Shared tsconfig bases
├── docker-compose.yml   # Development infrastructure (Postgres, Redis)
├── docker-compose.prod.yml # Full production stack composition
├── package.json         # Root workspace configuration
├── pnpm-workspace.yaml  # pnpm workspace definition
└── turbo.json           # Turborepo build pipeline configuration
```

---

## Prerequisites

Before setting up CodePilot, ensure you have the following installed:

- **Node.js**: v20 or higher
- **pnpm**: v10.x
- **Docker & Docker Compose**: For running PostgreSQL, pgvector, and Redis
- **Ollama**: Running locally for AI models
- **Git**: For repository cloning
- **GitHub App Credentials**: Required for authentication and repository access

---

## Installation & Local Development

### 1. Clone the repository

```bash
git clone https://github.com/lovesinghal31/codepilot.git
cd codepilot
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Environment Variables

You need to configure environment variables for each application in the monorepo.

**Root `.env` (Docker Infrastructure)**
```env
POSTGRES_USER="codepilot"
POSTGRES_PASSWORD="codepilot"
POSTGRES_DB="codepilot"
POSTGRES_PORT="5432"

REDIS_HOST="localhost"
REDIS_PORT="6379"
REDIS_STACK_PORT="8001"
```

**`apps/api/.env` (API Server)**
```env
PORT="8080"
DATABASE_URL="postgresql://codepilot:codepilot@localhost:5432/codepilot?schema=public"
REDIS_HOST="localhost"

# Authentication Secrets (generate random hex strings)
ACCESS_TOKEN_SECRET="..."
REFRESH_TOKEN_SECRET="..."
SESSION_SECRET="..."
ENCRYPTION_SECRET="..."

# GitHub App Integration
GITHUB_APP_ID="..."
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."
GITHUB_WEBHOOK_SECRET="..."
GITHUB_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n..."

# AI / Ollama
OLLAMA_URL="http://localhost:11434"
OLLAMA_CHAT_MODEL="qwen2.5-coder:3b"
OLLAMA_EMBED_MODEL="nomic-embed-text"

FRONTEND_URL="http://localhost:3000"
```

**`apps/worker/.env` (Worker Service)**
```env
DATABASE_URL="postgresql://codepilot:codepilot@localhost:5432/codepilot?schema=public"
REDIS_HOST="localhost"
ENCRYPTION_SECRET="..."
OLLAMA_URL="http://localhost:11434"
# Additional GitHub and API variables as needed by the worker
```

**`apps/web/.env.local` (Frontend)**
```env
NEXT_PUBLIC_API_URL="http://localhost:8080"
NEXT_PUBLIC_SESSION_COOKIE_NAME="codepilot_session"
```

---

## Database Setup

CodePilot uses Prisma and requires PostgreSQL with the `pgvector` extension.

First, start the local database via Docker:

```bash
docker compose up -d postgres
```

Then, initialize the database schema and generate the client:

```bash
# Generate Prisma client
pnpm --filter @repo/db run db:generate

# Run migrations to set up schema and pgvector
pnpm --filter @repo/db run db:migrate
```

---

## Ollama / AI Setup

CodePilot relies on [Ollama](https://ollama.com/) for local, private AI processing.

1. Install and start Ollama on your machine.
2. Pull the required models used by the ingestion and chat pipelines:

```bash
# Model used for code embeddings
ollama pull nomic-embed-text

# Model used for RAG chat and code review
ollama pull qwen2.5-coder:3b
```

By default, CodePilot expects Ollama to be running at `http://localhost:11434`.

---

## Running the Project

### Development Mode

1. **Start the infrastructure** (PostgreSQL + pgvector, Redis Stack):
   ```bash
   docker compose up -d
   ```

2. **Start the monorepo services** (API, Web Frontend, and Worker):
   ```bash
   pnpm dev
   ```
   This command uses Turborepo to concurrently start the Next.js frontend (port `3000`), the Express API (port `8080`), and the BullMQ background worker.

### Dockerized Environment

To run the entire stack using Docker (useful for testing production builds):

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

This spins up the Postgres database, Redis, API, Worker, and Web containers seamlessly.

---

## GitHub Integration Setup

CodePilot operates as a GitHub App to securely interact with your repositories.

1. Go to your GitHub Developer Settings and create a new **GitHub App**.
2. **Callback URLs**: Set to your frontend/API OAuth callback routes.
3. **Webhook URL**: Point to your API server (e.g., `https://your-domain/api/webhooks/github`).
4. **Permissions Required**:
   - Repository Contents (Read)
   - Pull Requests (Read & Write)
   - Metadata (Read)
5. **Events Subscribed**: `push`, `pull_request`, `installation`.
6. Generate a **Private Key** and download it.
7. Fill in the generated App ID, Client ID, Client Secret, Webhook Secret, and Private Key in your `.env` files.

---

## Production Deployment

Deploying CodePilot to production involves orchestrating the containerized services. The included `docker-compose.prod.yml` serves as the blueprint.

### Deployment Workflow:

1. **Build Docker Images**: The production compose file builds the `api`, `web`, and `worker` images directly from their respective Dockerfiles.
2. **Environment Configuration**: Ensure production `.env` files are securely injected. Update `DATABASE_URL` and `REDIS_HOST` to point to production-managed services if not using the local containers.
3. **Database Migrations**: Before starting the application containers, apply Prisma migrations:
   ```bash
   pnpm --filter @repo/db run db:deploy
   ```
4. **Start Services**:
   ```bash
   docker compose -f docker-compose.prod.yml up -d
   ```
5. **Networking**: Ensure your reverse proxy (e.g., Nginx, Traefik) routes traffic to the API container (`:8080`) and Web container (`:3000`) securely over HTTPS.

---

## Usage

A typical CodePilot workflow looks like this:

1. **Authenticate**: Log in to the CodePilot dashboard using your GitHub account.
2. **Connect a Repository**: Install the CodePilot GitHub App on your desired repositories.
3. **Ingestion Pipeline**: The worker automatically kicks off the ingestion process—cloning, parsing, chunking, and embedding the codebase into PostgreSQL.
4. **Chat with your Code**: Open the repository chat interface and ask semantic questions.

**Example questions:**
- *"How does authentication work in this repository?"*
- *"Where is the database connection initialized?"*
- *"Explain the architecture of the worker service."*
- *"Where are embeddings generated and stored?"*

The AI will retrieve the most relevant code chunks and generate an answer with accurate source file references.

<!-- --- -->
<!-- 
## Screenshots / Demo

> 📸 **Screenshot placeholder:** Add the CodePilot dashboard screenshot here.

> 📸 **Screenshot placeholder:** Add the ingestion/repository view screenshot here.

> 📸 **Screenshot placeholder:** Add the repository chat screenshot here. -->

---

## Development

To contribute to CodePilot, leverage the standard pnpm monorepo scripts:

- **Start dev servers**: `pnpm dev`
- **Build all packages**: `pnpm build`
- **Run linter**: `pnpm lint`
- **Format code**: `pnpm format`
- **Type check**: `pnpm typecheck`

For database schema changes, make sure to generate and migrate using the `@repo/db` package commands (e.g., `pnpm --filter @repo/db run db:migrate`).

---

## Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/amazing-feature`).
3. Make your changes and ensure `pnpm lint` and `pnpm typecheck` pass.
4. Commit your changes logically.
5. Open a Pull Request against the main branch.

---

## License

MIT
