'use client';

import Link from 'next/link';
import {
  MessageSquare,
  Search,
  Cog,
  Database,
  Container,
  Building2,
  GitBranch,
  Layers,
  Bot,
  ArrowRight,
  Terminal,
  Copy,
  Check,
  Zap,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import { useState } from 'react';

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

/* ────────────────────────────────────────────────────
   Feature data
   ──────────────────────────────────────────────────── */

const features = [
  {
    icon: MessageSquare,
    title: 'AI Repository Chat',
    description:
      'Ask natural-language questions about any codebase. Get contextual answers powered by RAG.',
  },
  {
    icon: Search,
    title: 'Semantic Search',
    description:
      'Search code by meaning, not just keywords. Find relevant functions, classes, and patterns instantly.',
  },
  {
    icon: Cog,
    title: 'Background Workers',
    description:
      'BullMQ-powered async job processing for repository ingestion, embedding, and AI review pipelines.',
  },
  {
    icon: GitBranch,
    title: 'GitHub Integration',
    description:
      'OAuth login, webhook-driven PR reviews, installation management, and incremental sync.',
  },
  {
    icon: Database,
    title: 'Vector Embeddings',
    description:
      '768-dimensional embeddings via nomic-embed-text stored in PostgreSQL with pgvector and HNSW indexing.',
  },
  {
    icon: Container,
    title: 'Docker Ready',
    description:
      'Full Docker Compose setup for development and production. One command to start everything.',
  },
  {
    icon: Building2,
    title: 'Production Architecture',
    description:
      'Express API, Next.js frontend, background workers — all battle-tested and production-ready.',
  },
  {
    icon: GitBranch,
    title: 'CI/CD',
    description:
      'GitHub Actions workflows for linting, type checking, building, and automated deployment.',
  },
  {
    icon: Layers,
    title: 'Monorepo',
    description:
      'Turborepo + pnpm workspaces. Shared packages for database, UI, types, and configuration.',
  },
  {
    icon: Bot,
    title: 'Local AI with Ollama',
    description:
      'Run AI models locally with Ollama. No external API keys required. Full privacy and control.',
  },
];

const pipelineSteps = [
  { label: 'GitHub Repo', color: 'from-slate-500 to-slate-600' },
  { label: 'Clone', color: 'from-blue-500 to-blue-600' },
  { label: 'Parser', color: 'from-cyan-500 to-cyan-600' },
  { label: 'Chunking', color: 'from-teal-500 to-teal-600' },
  { label: 'Embeddings', color: 'from-indigo-500 to-indigo-600' },
  { label: 'pgvector', color: 'from-violet-500 to-violet-600' },
  { label: 'Retriever', color: 'from-purple-500 to-purple-600' },
  { label: 'LLM', color: 'from-fuchsia-500 to-fuchsia-600' },
  { label: 'Answer', color: 'from-pink-500 to-pink-600' },
];

const installSteps = [
  { cmd: 'git clone https://github.com/lovesinghal31/codepilot.git', comment: '# Clone the repository' },
  { cmd: 'cd codepilot && pnpm install', comment: '# Install dependencies' },
  { cmd: 'docker compose up -d', comment: '# Start PostgreSQL & Redis' },
  { cmd: 'pnpm dev', comment: '# Start all services' },
];

/* ────────────────────────────────────────────────────
   Copy button component
   ──────────────────────────────────────────────────── */

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={copy}
      className="text-fd-muted-foreground hover:text-fd-foreground transition-colors p-1 rounded"
      aria-label="Copy to clipboard"
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
    </button>
  );
}

/* ────────────────────────────────────────────────────
   Homepage
   ──────────────────────────────────────────────────── */

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* ── Hero ──────────────────────────────────── */}
      <section className="hero-gradient relative flex flex-col items-center justify-center text-center px-6 pt-32 pb-24 md:pt-40 md:pb-32">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[var(--cp-accent)] opacity-[0.04] blur-[100px]" />
        </div>

        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 mb-6 text-xs font-medium rounded-full border border-fd-border bg-fd-card text-fd-muted-foreground">
            <Zap className="size-3.5 fill-[var(--cp-accent)] text-[var(--cp-accent)]" />
            AI-Powered Repository Intelligence
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-fd-foreground mb-6">
            Understand Any Repository{' '}
            <span className="bg-gradient-to-r from-[var(--cp-gradient-from)] to-[var(--cp-gradient-to)] bg-clip-text text-transparent">
              Instantly
            </span>
          </h1>

          <p className="text-lg md:text-xl text-fd-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            AI-powered repository analysis using embeddings, semantic search,
            and Retrieval-Augmented Generation. Connect a GitHub repo and start
            chatting with your code.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/docs"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-lg bg-[var(--cp-accent)] text-white hover:opacity-90 transition-opacity"
            >
              Get Started
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="https://github.com/lovesinghal31/codepilot"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-lg border border-fd-border bg-fd-card text-fd-foreground hover:bg-fd-muted transition-colors"
            >
              <GithubIcon className="size-4" />
              GitHub
              <ExternalLink className="size-3 text-fd-muted-foreground" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────── */}
      <section className="px-6 py-20 md:py-28">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-fd-foreground mb-4">
              Everything You Need
            </h2>
            <p className="text-fd-muted-foreground max-w-xl mx-auto">
              A complete platform for AI-powered repository analysis, built with
              modern tools and production-grade architecture.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="feature-card group rounded-xl border border-fd-border bg-fd-card p-6"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex items-center justify-center size-9 rounded-lg bg-[var(--cp-accent-muted)]">
                      <Icon className="size-4.5 text-[var(--cp-accent)]" />
                    </div>
                    <h3 className="font-semibold text-fd-foreground">
                      {feature.title}
                    </h3>
                  </div>
                  <p className="text-sm text-fd-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Architecture ──────────────────────────── */}
      <section className="px-6 py-20 md:py-28 bg-fd-muted/30">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-fd-foreground mb-4">
              Architecture Preview
            </h2>
            <p className="text-fd-muted-foreground max-w-xl mx-auto">
              From repository to AI-powered answers — the complete ingestion and
              retrieval pipeline.
            </p>
          </div>

          <div className="flex flex-col items-center">
            {pipelineSteps.map((step, i) => (
              <div key={step.label} className="flex flex-col items-center">
                <div className="pipeline-step">
                  <div
                    className={`px-6 py-3 rounded-lg bg-gradient-to-r ${step.color} text-white text-sm font-medium shadow-sm min-w-[140px] text-center`}
                  >
                    {step.label}
                  </div>
                </div>
                {i < pipelineSteps.length - 1 && (
                  <div className="flex flex-col items-center my-1">
                    <ChevronDown className="size-4 text-fd-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Quick Install ─────────────────────────── */}
      <section className="px-6 py-20 md:py-28">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-fd-foreground mb-4">
              Get Started in Minutes
            </h2>
            <p className="text-fd-muted-foreground">
              Four commands to go from zero to a running instance.
            </p>
          </div>

          <div className="rounded-xl border border-fd-border bg-fd-card overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-fd-border bg-fd-muted/30">
              <div className="flex items-center gap-2">
                <Terminal className="size-4 text-fd-muted-foreground" />
                <span className="text-xs font-medium text-fd-muted-foreground">
                  Terminal
                </span>
              </div>
              <CopyButton
                text={installSteps.map((s) => s.cmd).join('\n')}
              />
            </div>
            <div className="p-4 font-mono text-sm space-y-3">
              {installSteps.map((step) => (
                <div key={step.cmd}>
                  <div className="text-fd-muted-foreground text-xs mb-1">
                    {step.comment}
                  </div>
                  <div className="text-fd-foreground">
                    <span className="text-[var(--cp-accent)] select-none">
                      ${' '}
                    </span>
                    {step.cmd}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────── */}
      <section className="px-6 py-20 md:py-28 bg-fd-muted/30">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-fd-foreground mb-4">
            Ready to understand your codebase?
          </h2>
          <p className="text-fd-muted-foreground mb-8 max-w-lg mx-auto">
            Set up CodePilot in minutes and start asking questions about any
            repository. No external API keys required.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/docs/getting-started/installation"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-lg bg-[var(--cp-accent)] text-white hover:opacity-90 transition-opacity"
            >
              Read the Docs
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="https://github.com/lovesinghal31/codepilot"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium rounded-lg border border-fd-border bg-fd-card text-fd-foreground hover:bg-fd-muted transition-colors"
            >
              View on GitHub
              <ExternalLink className="size-3 text-fd-muted-foreground" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────── */}
      <footer className="border-t border-fd-border px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div>
              <h4 className="font-semibold text-fd-foreground mb-4 text-sm">
                Documentation
              </h4>
              <ul className="space-y-2.5">
                <li>
                  <Link
                    href="/docs"
                    className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
                  >
                    Introduction
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs/getting-started/installation"
                    className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
                  >
                    Installation
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs/getting-started/quick-start"
                    className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
                  >
                    Quick Start
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-fd-foreground mb-4 text-sm">
                Architecture
              </h4>
              <ul className="space-y-2.5">
                <li>
                  <Link
                    href="/docs/architecture/how-it-works"
                    className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
                  >
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs/architecture/embeddings"
                    className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
                  >
                    Embeddings
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs/ai-pipeline/repository-chat"
                    className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
                  >
                    AI Chat
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-fd-foreground mb-4 text-sm">
                Deployment
              </h4>
              <ul className="space-y-2.5">
                <li>
                  <Link
                    href="/docs/deployment/docker"
                    className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
                  >
                    Docker
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs/deployment/production"
                    className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
                  >
                    Production
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs/deployment/ci-cd"
                    className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
                  >
                    CI/CD
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-fd-foreground mb-4 text-sm">
                Community
              </h4>
              <ul className="space-y-2.5">
                <li>
                  <Link
                    href="https://github.com/lovesinghal31/codepilot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
                  >
                    GitHub
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs/community/contributing"
                    className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
                  >
                    Contributing
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs/community/roadmap"
                    className="text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors"
                  >
                    Roadmap
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-fd-border gap-4">
            <div className="flex items-center gap-2 text-sm text-fd-muted-foreground">
              <Zap className="size-4 fill-[var(--cp-accent)] text-[var(--cp-accent)]" />
              <span>
                Built with{' '}
                <Link
                  href="https://fumadocs.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-fd-foreground transition-colors"
                >
                  Fumadocs
                </Link>
              </span>
            </div>
            <p className="text-sm text-fd-muted-foreground">
              &copy; {new Date().getFullYear()} CodePilot. MIT License.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
