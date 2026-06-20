"use client"

import { useState } from "react"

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
  RiLoader4Line,
  RiShieldCheckLine,
  RiGitRepositoryLine,
  RiFlashlightLine,
} from "@remixicon/react"

import { UserService } from "@/hooks/services/user"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/error-handler"
import { useAuthStore } from "@/store/auth.store"
import { ROUTES } from "@/constants/routes"
import { useRouter } from "next/navigation"

export default function LogoutPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleLogout = async () => {
    try {
      setIsLoading(true)
      await UserService.logout()
      useAuthStore.getState().clearUser() // Clear user from Zustand store
      router.push(ROUTES.LOGIN)
      // window.location.reload() // Force reload to clear any client-side state
      toast.success("Logged out successfully")
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto flex min-h-svh max-w-7xl items-center px-4 py-8 md:px-6 lg:px-8">
      <div className="grid w-full items-center gap-12 lg:grid-cols-2">
        {/* Left Section */}
        <section className="hidden space-y-8 lg:block">
          <div className="space-y-4">
            <Badge variant="secondary" className="gap-2 px-3 py-1">
              <RiShieldCheckLine className="size-4" />
              Secure Session
            </Badge>

            <div className="space-y-3">
              <h1 className="max-w-xl text-5xl font-bold tracking-tight xl:text-6xl">
                Leaving <span className="text-primary">CodePilot?</span>
              </h1>

              <p className="max-w-lg text-lg leading-8 text-muted-foreground">
                You&apos;re about to sign out of your workspace. You can log back in
                at any time using GitHub.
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
                  <h3 className="font-medium">Session Security</h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Your session is securely managed and will be invalidated on
                    logout.
                  </p>
                </div>
              </div>

              <Separator />

              <div className="flex items-start gap-4">
                <div className="rounded-xl border bg-muted p-2.5">
                  <RiGitRepositoryLine className="size-5" />
                </div>

                <div>
                  <h3 className="font-medium">Repository Sync</h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Your repositories and settings remain safe and connected to
                    your GitHub account.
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
                <RiShieldCheckLine className="size-7" />
              </div>

              <div className="space-y-1">
                <CardTitle className="text-3xl font-bold tracking-tight">
                  Return Anytime
                </CardTitle>

                <CardDescription>
                  Sign back in instantly whenever you&apos;re ready to continue
                  building.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              <Button
                type="button"
                size="lg"
                className="h-12 w-full gap-2"
                disabled={isLoading}
                onClick={handleLogout}
              >
                {isLoading ? (
                  <>
                    <RiLoader4Line className="size-4 animate-spin" />
                    Signing out...
                  </>
                ) : (
                  <>
                    <RiShieldCheckLine className="size-5" />
                    Sign out of CodePilot
                  </>
                )}
              </Button>

              <p className="text-center text-sm leading-6 text-muted-foreground">
                You&rsquo;ll be redirected to the login page after signing out.
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
