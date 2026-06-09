"use client"

import Link from "next/link"

import { Button } from "@repo/ui/components/button"
import { Badge } from "@repo/ui/components/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card"
import { Separator } from "@repo/ui/components/separator"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@repo/ui/components/accordion"

import {
  RiArrowRightLine,
  RiBrainLine,
  RiGithubFill,
  RiCodeSSlashLine,
  RiSparkling2Line,
  RiGitRepositoryLine,
  RiSearchEyeLine,
  RiRobot2Line,
  RiFlashlightLine,
  RiTerminalBoxLine,
  RiDatabase2Line,
  RiShieldCheckLine,
  RiMapPinLine,
  RiTeamLine,
  RiGitPullRequestLine,
  RiNodeTree,
  RiStackLine,
  RiMagicLine,
  RiLockLine,
  RiTimeLine,
  RiCheckLine,
  RiCloseLine,
  RiQuestionLine,
  RiLink,
  RiEyeLine,
  RiFileSearchLine,
} from "@remixicon/react"

import type { ComponentType } from "react"

/* ─────────────────────── Types ─────────────────────── */

type IconComponent = ComponentType<{ className?: string }>

type FeatureCardData = {
  icon: IconComponent
  title: string
  description: string
  status: "live" | "coming-soon"
}

type CategoryCardData = {
  icon: IconComponent
  title: string
  description: string
  highlights: string[]
}

type WorkflowStepData = {
  step: string
  title: string
  description: string
  icon: IconComponent
}

type ComparisonItem = {
  text: string
}

type FAQItem = {
  question: string
  answer: string
}

/* ─────────────────────── Data ─────────────────────── */

const liveFeatures: FeatureCardData[] = [
  {
    icon: RiGithubFill,
    title: "GitHub Authentication",
    description:
      "Secure OAuth-based sign-in that connects directly to your GitHub identity and repositories.",
    status: "live",
  },
  {
    icon: RiBrainLine,
    title: "Repository Intelligence",
    description:
      "AI-powered analysis that understands project structure, dependencies, and architecture instantly.",
    status: "live",
  },
  {
    icon: RiRobot2Line,
    title: "AI Code Understanding",
    description:
      "Ask natural language questions about any codebase and receive contextual, accurate explanations.",
    status: "live",
  },
  {
    icon: RiSearchEyeLine,
    title: "Smart Repository Search",
    description:
      "Discover relevant files, functions, and logic paths across entire repositories in seconds.",
    status: "live",
  },
  {
    icon: RiDatabase2Line,
    title: "Persistent Context",
    description:
      "Your AI assistant remembers repository context across sessions for deeper, more relevant insights.",
    status: "live",
  },
  {
    icon: RiShieldCheckLine,
    title: "Secure Sessions",
    description:
      "Production-grade authentication with Redis-backed sessions and secure workflow protection.",
    status: "live",
  },
]

const comingSoonFeatures: FeatureCardData[] = [
  {
    icon: RiMapPinLine,
    title: "Architecture Mapping",
    description:
      "Visual dependency graphs and architecture diagrams generated from your actual codebase.",
    status: "coming-soon",
  },
  {
    icon: RiTeamLine,
    title: "Team Collaboration",
    description:
      "Shared workspaces, annotations, and collaborative code exploration for engineering teams.",
    status: "coming-soon",
  },
  {
    icon: RiGitPullRequestLine,
    title: "AI Pull Request Review",
    description:
      "Automated, context-aware PR reviews that understand your project's conventions and patterns.",
    status: "coming-soon",
  },
  {
    icon: RiNodeTree,
    title: "Codebase Visualization",
    description:
      "Interactive visual maps of module relationships, call graphs, and data flow across your project.",
    status: "coming-soon",
  },
  {
    icon: RiStackLine,
    title: "Multi-Repository Context",
    description:
      "Connect multiple repositories and trace logic, dependencies, and patterns across your entire org.",
    status: "coming-soon",
  },
  {
    icon: RiMagicLine,
    title: "AI Workflow Automation",
    description:
      "Automated code migrations, refactoring suggestions, and intelligent task orchestration.",
    status: "coming-soon",
  },
]

const categories: CategoryCardData[] = [
  {
    icon: RiBrainLine,
    title: "Repository Intelligence",
    description:
      "Instantly understand unfamiliar codebases without reading every file. CodePilot maps project structure, traces dependencies, and surfaces architectural patterns so you can onboard in minutes, not days.",
    highlights: [
      "Understand unfamiliar codebases instantly",
      "Trace dependencies across modules",
      "Surface architectural patterns automatically",
    ],
  },
  {
    icon: RiCodeSSlashLine,
    title: "AI Code Navigation",
    description:
      "Ask questions in plain English and get precise, contextual answers grounded in your actual code. Navigate logic flows, understand complex functions, and trace execution paths effortlessly.",
    highlights: [
      "Ask natural language questions about code",
      "Contextual understanding across files",
      "Trace logic and execution paths",
    ],
  },
  {
    icon: RiGithubFill,
    title: "GitHub Integration",
    description:
      "Seamlessly connect your GitHub account with secure OAuth authentication. Sync repositories, manage access, and keep your development workflow unified in a single workspace.",
    highlights: [
      "Secure OAuth authentication",
      "Seamless repository syncing",
      "Granular access management",
    ],
  },
  {
    icon: RiLockLine,
    title: "Security & Sessions",
    description:
      "Built with production-grade security from the ground up. Redis-backed sessions, encrypted tokens, and secure API workflows ensure your code and credentials stay protected.",
    highlights: [
      "Production-grade authentication",
      "Redis-backed session management",
      "Encrypted tokens and secure workflows",
    ],
  },
]

const workflowSteps: WorkflowStepData[] = [
  {
    step: "01",
    title: "Connect GitHub",
    description:
      "Authenticate securely with GitHub OAuth. Your identity and repositories are linked instantly.",
    icon: RiGithubFill,
  },
  {
    step: "02",
    title: "Import Repositories",
    description:
      "Select repositories to analyze. CodePilot indexes structure, dependencies, and patterns.",
    icon: RiGitRepositoryLine,
  },
  {
    step: "03",
    title: "Ask CodePilot Anything",
    description:
      "Get instant, context-aware answers about architecture, logic, and code across your entire project.",
    icon: RiSparkling2Line,
  },
]

const withoutCodePilot: ComparisonItem[] = [
  { text: "Manually searching through hundreds of files" },
  { text: "Slowly piecing together architecture from READMEs" },
  { text: "Constant context switching between tools" },
  { text: "Onboarding to new repos takes days or weeks" },
  { text: "Debugging without understanding the full picture" },
]

const withCodePilot: ComparisonItem[] = [
  { text: "Instant repository understanding with AI" },
  { text: "Architecture insights generated automatically" },
  { text: "Unified workspace with everything in one place" },
  { text: "Onboard to any codebase in minutes" },
  { text: "Faster debugging with full context awareness" },
]

const faqItems: FAQItem[] = [
  {
    question: "Is CodePilot free?",
    answer:
      "Yes. CodePilot is currently free during early access. We plan to introduce a generous free tier alongside premium plans for teams and advanced features.",
  },
  {
    question: "Do I need a GitHub account?",
    answer:
      "Yes. CodePilot uses GitHub OAuth for authentication and repository access. A GitHub account is required to sign in and connect your repositories.",
  },
  {
    question: "Can CodePilot understand large repositories?",
    answer:
      "Absolutely. CodePilot is designed for large, complex codebases. It indexes project structure, traces dependencies, and provides contextual answers regardless of repository size.",
  },
  {
    question: "Is my repository data secure?",
    answer:
      "Security is foundational to CodePilot. We use production-grade OAuth, Redis-backed sessions, encrypted tokens, and never store your source code permanently. Your data stays protected.",
  },
  {
    question: "Are teams and collaboration supported?",
    answer:
      "Team collaboration is on our roadmap. We're building shared workspaces, collaborative annotations, and team-level insights. Stay tuned for updates.",
  },
]

/* ─────────────────────── Page ─────────────────────── */

export default function FeaturesPage() {
  return (
    <main className="container mx-auto max-w-7xl space-y-28 px-4 py-8 md:px-6 lg:px-8 lg:py-12">
      <HeroSection />
      <CoreFeaturesGrid />
      <FeatureCategoriesSection />
      <WorkflowSection />
      <ComparisonSection />
      <FAQSection />
      <Separator />
      <FinalCTASection />
    </main>
  )
}

/* ─────────────────────── Sections ─────────────────────── */

function HeroSection() {
  return (
    <section className="relative overflow-hidden py-10 lg:py-20">
      <div className="absolute inset-0 -z-10 bg-muted/20" />

      <div className="mx-auto max-w-5xl space-y-8 text-center">
        <Badge variant="secondary" className="gap-2 px-4 py-1">
          <RiSparkling2Line className="size-4" />
          Platform Features
        </Badge>

        <div className="space-y-5">
          <h1 className="text-5xl font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            Everything You Need to
            <br />
            <span className="text-primary">Master Any Codebase.</span>
          </h1>

          <p className="mx-auto max-w-3xl text-lg leading-8 text-muted-foreground md:text-xl">
            Repository intelligence, AI-powered code navigation, and
            developer-first workflows. CodePilot gives you superpowers for
            understanding and shipping code faster.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/login">
            <Button size="lg" className="gap-2">
              Continue with GitHub
              <RiArrowRightLine className="size-4" />
            </Button>
          </Link>

          <Link href="#features">
            <Button size="lg" variant="outline">
              Explore Features
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}

function CoreFeaturesGrid() {
  return (
    <section id="features" className="space-y-10">
      <div className="space-y-3 text-center">
        <Badge variant="secondary">Features</Badge>

        <h2 className="text-4xl font-bold tracking-tight">
          Built for modern developers
        </h2>

        <p className="mx-auto max-w-2xl text-muted-foreground">
          From secure authentication to AI-powered code intelligence — every
          feature is designed to accelerate your development workflow.
        </p>
      </div>

      {/* Live Features */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="gap-1.5">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            Live
          </Badge>

          <span className="text-sm text-muted-foreground">
            Available now in early access
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {liveFeatures.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </div>

      {/* Coming Soon Features */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="gap-1.5">
            <RiTimeLine className="size-3" />
            Coming Soon
          </Badge>

          <span className="text-sm text-muted-foreground">On the roadmap</span>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {comingSoonFeatures.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </div>
    </section>
  )
}

function FeatureCategoriesSection() {
  return (
    <section className="space-y-10">
      <div className="space-y-3 text-center">
        <Badge variant="secondary">Capabilities</Badge>

        <h2 className="text-4xl font-bold tracking-tight">
          Deep-dive into what CodePilot does
        </h2>

        <p className="mx-auto max-w-2xl text-muted-foreground">
          Each capability is purpose-built for developer workflows — from
          understanding unfamiliar codebases to shipping with confidence.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {categories.map((category) => (
          <FeatureCategoryCard key={category.title} {...category} />
        ))}
      </div>
    </section>
  )
}

function WorkflowSection() {
  return (
    <section className="space-y-8">
      <div className="space-y-3 text-center">
        <Badge variant="secondary">Workflow</Badge>

        <h2 className="text-4xl font-bold tracking-tight">
          Up and running in three steps
        </h2>

        <p className="mx-auto max-w-2xl text-muted-foreground">
          Connect your GitHub, import your repositories, and start asking
          questions. It&apos;s that simple.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {workflowSteps.map((step) => (
          <WorkflowCard key={step.step} {...step} />
        ))}
      </div>
    </section>
  )
}

function ComparisonSection() {
  return (
    <section className="space-y-8">
      <div className="space-y-3 text-center">
        <Badge variant="secondary">Comparison</Badge>

        <h2 className="text-4xl font-bold tracking-tight">
          The difference is night and day
        </h2>

        <p className="mx-auto max-w-2xl text-muted-foreground">
          Stop fighting your codebase. Start understanding it.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Without CodePilot */}
        <Card className="border-border/60">
          <CardHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl border bg-muted">
              <RiCloseLine className="size-5 text-muted-foreground" />
            </div>

            <CardTitle className="text-lg">Without CodePilot</CardTitle>

            <CardDescription>
              The old way of navigating codebases
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3">
            {withoutCodePilot.map((item) => (
              <ComparisonRow
                key={item.text}
                text={item.text}
                variant="without"
              />
            ))}
          </CardContent>
        </Card>

        {/* With CodePilot */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
              <RiSparkling2Line className="size-5 text-primary" />
            </div>

            <CardTitle className="text-lg">With CodePilot</CardTitle>

            <CardDescription>
              AI-powered repository intelligence
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3">
            {withCodePilot.map((item) => (
              <ComparisonRow key={item.text} text={item.text} variant="with" />
            ))}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

function FAQSection() {
  return (
    <section className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-3 text-center">
        <Badge variant="secondary">FAQ</Badge>

        <h2 className="text-4xl font-bold tracking-tight">
          Frequently asked questions
        </h2>

        <p className="mx-auto max-w-2xl text-muted-foreground">
          Everything you need to know about CodePilot.
        </p>
      </div>

      <Accordion className="w-full">
        {faqItems.map((item, index) => (
          <AccordionItem key={item.question} value={String(index + 1)}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>
              <p className="text-muted-foreground">{item.answer}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}

function FinalCTASection() {
  return (
    <section className="pb-16 text-center">
      <div className="mx-auto max-w-3xl space-y-6">
        <Badge variant="secondary" className="gap-2 px-4 py-1">
          <RiFlashlightLine className="size-4" />
          Get Started
        </Badge>

        <h2 className="text-4xl font-bold tracking-tight">
          Build faster with repository intelligence
        </h2>

        <p className="text-lg text-muted-foreground">
          Stop wasting hours navigating unfamiliar repositories. Let CodePilot
          understand the code so you can focus on shipping.
        </p>

        <Link href="/login">
          <Button size="lg" className="gap-2">
            Continue with GitHub
            <RiArrowRightLine className="size-4" />
          </Button>
        </Link>

        <p className="text-sm text-muted-foreground">
          Free during early access · No credit card required
        </p>
      </div>
    </section>
  )
}

/* ─────────────────────── Components ─────────────────────── */

function FeatureCard({
  icon: Icon,
  title,
  description,
  status,
}: FeatureCardData) {
  const isLive = status === "live"

  return (
    <Card className={!isLive ? "opacity-75" : undefined}>
      <CardHeader>
        <div className="mb-2 flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border bg-muted">
            <Icon className="size-5" />
          </div>

          {isLive ? (
            <Badge variant="secondary" className="gap-1.5">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
              </span>
              Live
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1.5">
              <RiTimeLine className="size-3" />
              Soon
            </Badge>
          )}
        </div>

        <CardTitle>{title}</CardTitle>

        <CardDescription>{description}</CardDescription>
      </CardHeader>
    </Card>
  )
}

function FeatureCategoryCard({
  icon: Icon,
  title,
  description,
  highlights,
}: CategoryCardData) {
  return (
    <Card className="border-border/60">
      <CardHeader>
        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl border bg-primary/5">
          <Icon className="size-5 text-primary" />
        </div>

        <CardTitle className="text-lg">{title}</CardTitle>

        <CardDescription className="leading-relaxed">
          {description}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="space-y-2.5">
          {highlights.map((highlight) => (
            <div key={highlight} className="flex items-start gap-3">
              <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <RiCheckLine className="size-3 text-primary" />
              </div>

              <span className="text-sm text-muted-foreground">{highlight}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function WorkflowCard({
  step,
  title,
  description,
  icon: Icon,
}: WorkflowStepData) {
  return (
    <Card>
      <CardHeader>
        <div className="mb-2 flex items-center gap-3">
          <Badge>{step}</Badge>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl border bg-muted">
            <Icon className="size-5 text-primary" />
          </div>
        </div>

        <CardTitle>{title}</CardTitle>
      </CardHeader>

      <CardContent>
        <CardDescription>{description}</CardDescription>
      </CardContent>
    </Card>
  )
}

function ComparisonRow({
  text,
  variant,
}: {
  text: string
  variant: "with" | "without"
}) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${
          variant === "with" ? "bg-primary/10" : "bg-muted"
        }`}
      >
        {variant === "with" ? (
          <RiCheckLine className="size-3 text-primary" />
        ) : (
          <RiCloseLine className="size-3 text-muted-foreground" />
        )}
      </div>

      <span className="text-sm text-muted-foreground">{text}</span>
    </div>
  )
}
