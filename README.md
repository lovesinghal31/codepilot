# CodePilot - Full Stack TypeScript Monorepo

A modern, scalable full-stack application built with TypeScript, featuring a Next.js frontend, Express API, and background workers.

## 📦 Tech Stack

- **Frontend**: Next.js 14+ with React, TailwindCSS, shadcn/ui
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Job Queue**: Background job processing with Bull/Redis
- **Package Manager**: pnpm with workspaces
- **Build Tool**: Turbo for monorepo orchestration
- **Linting**: ESLint with shared config

## 🏗️ Project Structure

```
apps/
├── api/           # Express REST API server
├── web/           # Next.js 14 frontend application
└── worker/        # Background job worker service

packages/
├── database/      # Prisma schema & migrations
├── shared/        # Shared utilities, types, schemas
├── ui/            # Reusable React UI components (shadcn/ui)
├── eslint-config/ # Shared ESLint configuration
└── typescript-config/ # Shared TypeScript configuration
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- pnpm 9+
- Docker (optional, for database)

### Installation

```bash
# Install dependencies
pnpm install

# Setup environment variables
cp .env.example .env.local

# Run database migrations
pnpm run db:migrate

# Start development servers
pnpm run dev
```

## 📋 Available Commands

### Development

- `pnpm run dev` - Start all apps in development mode
- `pnpm run build` - Build all apps for production
- `pnpm run test` - Run tests across monorepo
- `pnpm run lint` - Lint all packages
- `pnpm run format` - Format code with Prettier

### Database

- `pnpm run db:migrate` - Run Prisma migrations
- `pnpm run db:studio` - Open Prisma Studio
- `pnpm run db:seed` - Seed database with initial data

### Docker

- `pnpm run docker:up` - Start services with Docker Compose
- `pnpm run docker:down` - Stop Docker services

## 🎨 UI Components

### Adding Components

```bash
pnpm dlx shadcn@latest add button -c apps/web
```

### Using Components

```tsx
import { Button } from "@workspace/ui/components/button";
```

## 📱 Apps Overview

### API (`apps/api`)

- REST API endpoints for authentication, users, AI services, repositories
- Middleware: Authentication, rate limiting, error handling, logging
- Job queue integration for async processing
- Request validation with Zod schemas

### Web (`apps/web`)

- Next.js frontend with SSR/SSG
- Authentication provider (Auth0/NextAuth integration)
- Dashboard and marketing layouts
- API client with error handling
- Theme switching support

### Worker (`apps/worker`)

- Background job processing
- Session cleanup and maintenance tasks
- Scheduled job execution
- Queue consumer for async operations

## 🔐 Authentication

- Session-based & token authentication
- Auth middleware protection on API routes
- Client-side auth provider in web app
- Rate limiting on auth endpoints

## 📝 Environment Configuration

Each app loads configuration from:

- `.env.local` (local overrides)
- `.env.{APP_ENV}` (environment-specific)
- Environment variables (highest priority)

Key variables: `DATABASE_URL`, `API_URL`, `JWT_SECRET`, `REDIS_URL`

## 🧪 Testing & Quality

- ESLint for code linting
- TypeScript strict mode enabled
- Shared linting rules across packages
- Pre-commit hooks (optional)

## 📦 Dependencies

All packages use **pnpm workspaces** for efficient dependency management:

- Monorepo root dependencies: Turbo, Docker, dev tools
- Shared dependencies installed once at root
- Package-specific dependencies in respective `package.json`

## 🔄 Monorepo Commands

Run commands across all packages:

```bash
# From specific app
pnpm -F @workspace/api run build

# From root
pnpm run build # Builds all via Turbo
```

## 📚 Documentation

- API endpoints: See `apps/api/routes/`
- Database schema: See `packages/database/prisma/schema.prisma`
- Component library: See `packages/ui/src/components/`
- Shared utilities: See `packages/shared/src/`

## 🛠️ Troubleshooting

- **Port conflicts**: Change ports in app config files
- **Database errors**: Run `pnpm run db:migrate:reset`
- **Dependency issues**: Run `pnpm install --force`
- **Build failures**: Clear `.turbo` cache: `rm -rf .turbo`

## 📄 License

MIT
