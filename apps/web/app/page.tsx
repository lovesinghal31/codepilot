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
} from "@remixicon/react"

import type { ComponentType } from "react"

export default function HomePage() {
  return (
    <main className="container mx-auto max-w-7xl space-y-28 px-4 py-8 md:px-6 lg:px-8 lg:py-12">
      {/* Hero */}
      <section className="relative overflow-hidden py-10 lg:py-20">
        <div className="absolute inset-0 -z-10 bg-muted/20" />

        <div className="mx-auto max-w-5xl space-y-8 text-center">
          <Badge variant="secondary" className="gap-2 px-4 py-1">
            <RiSparkling2Line className="size-4" />
            AI-powered Developer Workspace
          </Badge>

          <div className="space-y-5">
            <h1 className="text-5xl font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Understand Codebases.
              <br />
              <span className="text-primary">Ship Faster.</span>
            </h1>

            <p className="mx-auto max-w-3xl text-lg leading-8 text-muted-foreground md:text-xl">
              CodePilot helps developers understand repositories, navigate large
              codebases, and accelerate development using AI-powered repository
              intelligence.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/login">
              <Button size="lg" className="gap-2">
                Continue with GitHub
                <RiArrowRightLine className="size-4" />
              </Button>
            </Link>
            <Link href="/features">
              <Button size="lg" variant="outline">
                Explore Features
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Workspace Preview */}
      <section className="relative">
        <Card className="overflow-hidden border-border/60">
          <CardContent className="p-0">
            <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
              {/* Left */}
              <div className="space-y-6 border-b p-8 lg:border-r lg:border-b-0 lg:p-10">
                <div className="flex items-center gap-2">
                  <div className="size-3 rounded-full bg-muted-foreground/40" />
                  <div className="size-3 rounded-full bg-muted-foreground/40" />
                  <div className="size-3 rounded-full bg-muted-foreground/40" />
                </div>

                <div className="space-y-4">
                  <Badge variant="secondary" className="gap-2">
                    <RiGithubFill className="size-4" />
                    Repository Intelligence
                  </Badge>

                  <h2 className="text-3xl font-bold tracking-tight">
                    Your AI pair programmer for large codebases
                  </h2>

                  <p className="max-w-xl text-muted-foreground">
                    Ask questions, understand project architecture, trace logic
                    across files, and discover hidden insights instantly.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FeatureMiniCard
                    icon={RiSearchEyeLine}
                    title="Understand Code"
                    description="Navigate unfamiliar repositories faster."
                  />

                  <FeatureMiniCard
                    icon={RiRobot2Line}
                    title="AI Assistance"
                    description="Context-aware code understanding."
                  />

                  <FeatureMiniCard
                    icon={RiGitRepositoryLine}
                    title="Repo Insights"
                    description="Understand architecture instantly."
                  />

                  <FeatureMiniCard
                    icon={RiFlashlightLine}
                    title="Faster Debugging"
                    description="Find logic paths quickly."
                  />
                </div>
              </div>

              {/* Right */}
              <div className="bg-muted/40 p-8 lg:p-10">
                <div className="rounded-2xl border bg-background p-5 shadow-sm">
                  <div className="flex items-center gap-2 border-b pb-4">
                    <RiTerminalBoxLine className="size-5 text-primary" />

                    <span className="text-sm font-medium">
                      Repository Analysis
                    </span>
                  </div>

                  <div className="space-y-4 pt-5 text-sm">
                    <div className="rounded-xl border bg-muted/50 p-4">
                      <p className="font-medium">Ask CodePilot</p>

                      <p className="mt-2 text-muted-foreground">
                        “Explain how auth flows through this repository.”
                      </p>
                    </div>

                    <div className="rounded-xl border bg-primary/5 p-4">
                      <div className="flex items-center gap-2">
                        <RiBrainLine className="size-4 text-primary" />

                        <span className="font-medium">AI Response</span>
                      </div>

                      <p className="mt-2 text-muted-foreground">
                        Authentication uses GitHub OAuth → Redis sessions →
                        middleware validation → protected routes.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Features */}
      <section id="features" className="space-y-10">
        <div className="space-y-3 text-center">
          <Badge variant="secondary">Features</Badge>

          <h2 className="text-4xl font-bold tracking-tight">
            Built for modern developers
          </h2>

          <p className="mx-auto max-w-2xl text-muted-foreground">
            Everything you need to navigate, understand, and work faster in
            complex repositories.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <FeatureCard
            icon={RiBrainLine}
            title="Repository Intelligence"
            description="Understand large repositories using contextual AI explanations."
          />

          <FeatureCard
            icon={RiCodeSSlashLine}
            title="Code Navigation"
            description="Trace functions, architecture, and dependencies effortlessly."
          />

          <FeatureCard
            icon={RiGithubFill}
            title="GitHub Integration"
            description="Connect repositories securely using GitHub OAuth."
          />

          <FeatureCard
            icon={RiSearchEyeLine}
            title="Smart Search"
            description="Quickly discover relevant files and logic."
          />

          <FeatureCard
            icon={RiDatabase2Line}
            title="Persistent Context"
            description="AI remembers repository context for better assistance."
          />

          <FeatureCard
            icon={RiShieldCheckLine}
            title="Secure Sessions"
            description="Production-grade authentication and protected workflows."
          />
        </div>
      </section>

      {/* How it works */}
      <section className="space-y-8">
        <div className="space-y-3 text-center">
          <Badge variant="secondary">Workflow</Badge>

          <h2 className="text-4xl font-bold tracking-tight">
            How CodePilot works
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {[
            "Connect with GitHub",
            "Import repositories",
            "Ask CodePilot anything",
          ].map((step, index) => (
            <Card key={step}>
              <CardHeader>
                <Badge className="w-fit">0{index + 1}</Badge>

                <CardTitle>{step}</CardTitle>
              </CardHeader>

              <CardContent>
                <CardDescription>
                  {index === 0 && "Authenticate securely using GitHub OAuth."}

                  {index === 1 &&
                    "Sync repositories and analyze project structure."}

                  {index === 2 &&
                    "Get architecture insights, explanations, and context."}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl space-y-8">
        <div className="space-y-3 text-center">
          <Badge variant="secondary">FAQ</Badge>

          <h2 className="text-4xl font-bold tracking-tight">
            Frequently asked questions
          </h2>
        </div>

        <Accordion className="w-full">
          <AccordionItem value="1">
            <AccordionTrigger>Is CodePilot free?</AccordionTrigger>
            <AccordionContent>
              Yes, currently CodePilot is free during early access.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="2">
            <AccordionTrigger>Is GitHub required?</AccordionTrigger>
            <AccordionContent>
              Yes. Authentication and repository access are powered through
              GitHub.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="3">
            <AccordionTrigger>Can it understand large repos?</AccordionTrigger>
            <AccordionContent>
              Yes. CodePilot is designed to help developers navigate large and
              unfamiliar codebases.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      <Separator />

      {/* CTA */}
      <section className="pb-16 text-center">
        <div className="mx-auto max-w-3xl space-y-6">
          <h2 className="text-4xl font-bold tracking-tight">
            Start building faster with AI
          </h2>
          <p className="text-lg text-muted-foreground">
            Stop wasting time navigating unfamiliar repositories. Let CodePilot
            understand the code for you.
          </p>
          <Link href="/login">
            <Button size="lg" className="gap-2">
              Continue with GitHub
              <RiArrowRightLine className="size-4" />
            </Button>
          </Link>{" "}
        </div>
      </section>
    </main>
  )
}

interface FeatureCardProps {
  icon: ComponentType<{
    className?: string
  }>
  title: string
  description: string
}

function FeatureCard({ icon: Icon, title, description }: FeatureCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl border bg-muted">
          <Icon className="size-5" />
        </div>

        <CardTitle>{title}</CardTitle>

        <CardDescription>{description}</CardDescription>
      </CardHeader>
    </Card>
  )
}

function FeatureMiniCard({ icon: Icon, title, description }: FeatureCardProps) {
  return (
    <div className="rounded-xl border bg-muted/40 p-4">
      <Icon className="size-5 text-primary" />

      <h4 className="mt-3 font-medium">{title}</h4>

      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
