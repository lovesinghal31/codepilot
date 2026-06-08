"use client"

import { useState } from "react"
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
  RiGithubFill,
  RiLoader4Line,
  RiShieldCheckLine,
  RiGitRepositoryLine,
  RiFlashlightLine,
} from "@remixicon/react"

import { UserService } from "@/hooks/services/user"

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)

  const handleGitHubLogin = () => {
    setIsLoading(true)
    UserService.loginWithGitHub()
  }

  return (
    <div className="container mx-auto flex min-h-svh max-w-7xl items-center px-4 py-8 md:px-6 lg:px-8">
      <div className="grid w-full items-center gap-12 lg:grid-cols-2">
        {/* Left Section */}
        <section className="hidden space-y-8 lg:block">
          <div className="space-y-4">
            <Badge variant="secondary" className="gap-2 px-3 py-1">
              <RiGithubFill className="size-4" />
              GitHub Authentication
            </Badge>

            <div className="space-y-3">
              <h1 className="max-w-xl text-5xl font-bold tracking-tight xl:text-6xl">
                Welcome to <span className="text-primary">CodePilot</span>
              </h1>

              <p className="max-w-lg text-lg leading-8 text-muted-foreground">
                Continue with GitHub to securely access your workspace, sync
                repositories, and manage your developer workflow.
              </p>
            </div>
          </div>

          <Card className="max-w-lg border-border/60 bg-card/60 backdrop-blur-sm">
            <CardContent className="space-y-5 p-6">
              <div className="flex items-start gap-4">
                <div className="rounded-xl border bg-muted p-2.5">
                  <RiShieldCheckLine className="size-5" />
                </div>

                <div>
                  <h3 className="font-medium">Secure Authentication</h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Protected sign-in with GitHub OAuth and secure session
                    handling.
                  </p>
                </div>
              </div>

              <Separator />

              <div className="flex items-start gap-4">
                <div className="rounded-xl border bg-muted p-2.5">
                  <RiGitRepositoryLine className="size-5" />
                </div>

                <div>
                  <h3 className="font-medium">Repository Integration</h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Connect repositories and streamline development workflows.
                  </p>
                </div>
              </div>

              <Separator />

              <div className="flex items-start gap-4">
                <div className="rounded-xl border bg-muted p-2.5">
                  <RiFlashlightLine className="size-5" />
                </div>

                <div>
                  <h3 className="font-medium">Faster Workflow</h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Everything synced in one place for better productivity.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Right Section */}
        <section className="mx-auto w-full max-w-md">
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="space-y-3 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border bg-muted">
                <RiGithubFill className="size-7" />
              </div>

              <div className="space-y-1">
                <CardTitle className="text-3xl font-bold tracking-tight">
                  Sign in
                </CardTitle>

                <CardDescription>
                  Continue with GitHub to access your account
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              <Button
                type="button"
                size="lg"
                className="h-12 w-full gap-2"
                disabled={isLoading}
                onClick={handleGitHubLogin}
              >
                {isLoading ? (
                  <>
                    <RiLoader4Line className="size-4 animate-spin" />
                    Redirecting...
                  </>
                ) : (
                  <>
                    <RiGithubFill className="size-5" />
                    Continue with GitHub
                  </>
                )}
              </Button>

              <p className="text-center text-sm leading-6 text-muted-foreground">
                By continuing, you agree to our{" "}
                <Link
                  href="/terms"
                  className="font-medium text-primary hover:underline"
                >
                  Terms
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-primary hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
