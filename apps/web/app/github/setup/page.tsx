"use client"

import { use, useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"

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
import { Skeleton } from "@repo/ui/components/skeleton"

import {
  RiGithubFill,
  RiLoader4Line,
  RiCheckboxCircleLine,
  RiCloseCircleLine,
  RiArrowRightLine,
  RiUser3Line,
  RiBuilding2Line,
  RiHashtag,
} from "@remixicon/react"

import { toast } from "sonner"
import { GithubService } from "@/hooks/services/github"
import { getErrorMessage } from "@/lib/error-handler"
import { ROUTES } from "@/constants/routes"
import type { VerifyInstallationResponse } from "@repo/shared/types/domain/github/github.types"

const MAX_RETRIES = 5
const RETRY_DELAY_MS = 2000

type VerificationState =
  | { status: "loading"; attempt?: number }
  | { status: "success"; data: VerifyInstallationResponse }
  | { status: "error"; message: string }

export default function GitHubSetupPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { installation_id, setup_action } = use(searchParams)
  const router = useRouter()

  const [verification, setVerification] = useState<VerificationState>({
    status: "loading",
  })

  const abortRef = useRef(false)

  const verifyInstallation = useCallback(
    async (retryCount = 0) => {
      const rawId = Array.isArray(installation_id)
        ? installation_id[0]
        : installation_id

      const installationId = Number(rawId)

      if (!rawId || isNaN(installationId) || installationId <= 0) {
        const msg = "Invalid or missing installation ID."
        setVerification({ status: "error", message: msg })
        toast.error(msg)
        return
      }

      setVerification({ status: "loading", attempt: retryCount + 1 })

      try {
        const result = await GithubService.verifyAppInstallation({
          installationId,
        })

        if (abortRef.current) return

        if (result.verified) {
          setVerification({ status: "success", data: result })
          toast.success("GitHub App installed successfully!")
          return
        }

        // Not verified yet — retry if we have attempts left
        if (retryCount < MAX_RETRIES - 1) {
          await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
          if (abortRef.current) return
          return verifyInstallation(retryCount + 1)
        }

        // Exhausted all retries — show the unverified result
        setVerification({ status: "success", data: result })
        toast.warning("Installation found but not yet verified.", {
          description: `Account: ${result.accountLogin ?? "Unknown"}`,
        })
      } catch (error) {
        if (abortRef.current) return

        // On error, retry if we have attempts left (webhook may not have arrived yet)
        if (retryCount < MAX_RETRIES - 1) {
          await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
          if (abortRef.current) return
          return verifyInstallation(retryCount + 1)
        }

        const msg = getErrorMessage(error)
        setVerification({ status: "error", message: msg })
        toast.error("Verification failed", { description: msg })
      }
    },
    [installation_id]
  )

  useEffect(() => {
    abortRef.current = false
    verifyInstallation()
    return () => {
      abortRef.current = true
    }
  }, [verifyInstallation])

  return (
    <div className="container mx-auto flex min-h-svh max-w-5xl items-center justify-center px-4 py-8 md:px-6 lg:px-8">
      <div className="w-full max-w-lg">
        {/* Header Badge */}
        <div className="mb-6 flex justify-center">
          <Badge variant="secondary" className="gap-2 px-3 py-1">
            <RiGithubFill className="size-4" />
            GitHub App Setup
          </Badge>
        </div>

        {/* Loading State */}
        {verification.status === "loading" && (
          <LoadingCard attempt={verification.attempt} />
        )}

        {/* Success State */}
        {verification.status === "success" && (
          <ResultCard
            data={verification.data}
            setupAction={
              Array.isArray(setup_action) ? setup_action[0] : setup_action
            }
            onNavigate={() => router.push(ROUTES.DASHBOARD.ROOT)}
          />
        )}

        {/* Error State */}
        {verification.status === "error" && (
          <ErrorCard
            message={verification.message}
            onRetry={verifyInstallation}
            onNavigate={() => router.push(ROUTES.DASHBOARD.ROOT)}
          />
        )}
      </div>
    </div>
  )
}

/* ─── Loading Card ──────────────────────────────────────────────────────── */

function LoadingCard({ attempt }: { attempt?: number }) {
  const isRetrying = attempt !== undefined && attempt > 1

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="space-y-3 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border bg-muted">
          <RiLoader4Line className="size-7 animate-spin text-muted-foreground" />
        </div>

        <div className="space-y-1">
          <CardTitle className="text-2xl font-bold tracking-tight">
            {isRetrying ? "Waiting for GitHub…" : "Verifying Installation"}
          </CardTitle>
          <CardDescription>
            {isRetrying
              ? `GitHub is still processing the installation. Retrying… (attempt ${attempt} of ${MAX_RETRIES})`
              : "Connecting with GitHub to verify your app installation…"}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <Separator />
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
            <Skeleton className="h-4 w-full" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

/* ─── Result Card (Verified / Unverified) ───────────────────────────────── */

function ResultCard({
  data,
  setupAction,
  onNavigate,
}: {
  data: VerifyInstallationResponse
  setupAction: string | undefined
  onNavigate: () => void
}) {
  const router = useRouter()
  const isVerified = data.verified

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="space-y-3 text-center">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border ${
            isVerified
              ? "border-emerald-500/20 bg-emerald-500/10"
              : "border-amber-500/20 bg-amber-500/10"
          }`}
        >
          {isVerified ? (
            <RiCheckboxCircleLine className="size-7 text-emerald-500" />
          ) : (
            <RiCloseCircleLine className="size-7 text-amber-500" />
          )}
        </div>

        <div className="space-y-1">
          <CardTitle className="text-2xl font-bold tracking-tight">
            {isVerified ? "Installation Verified" : "Verification Failed"}
          </CardTitle>
          <CardDescription>
            {isVerified
              ? "Your GitHub App has been successfully connected."
              : `Logged in as ${data.accountLogin ?? "Unknown"}. The installation was found but could not be fully verified.`}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <Separator />

        {/* Details */}
        <div className="space-y-3">
          <DetailRow
            icon={<RiHashtag className="size-4" />}
            label="Installation ID"
            value={String(data.installationId)}
          />

          {data.accountLogin && (
            <DetailRow
              icon={<RiUser3Line className="size-4" />}
              label="Account"
              value={data.accountLogin}
            />
          )}

          {data.accountType && (
            <DetailRow
              icon={<RiBuilding2Line className="size-4" />}
              label="Account Type"
              value={data.accountType}
            />
          )}

          {setupAction && (
            <DetailRow
              icon={<RiGithubFill className="size-4" />}
              label="Setup Action"
              value={setupAction}
            />
          )}
        </div>

        <Separator />

        {/* Status Badge */}
        <div className="flex justify-center">
          <Badge
            variant={isVerified ? "default" : "destructive"}
            className="gap-1.5 px-3 py-1"
          >
            {isVerified ? (
              <RiCheckboxCircleLine className="size-3.5" />
            ) : (
              <RiCloseCircleLine className="size-3.5" />
            )}
            {isVerified ? "Verified" : "Not Verified"}
          </Badge>
        </div>

        {/* Navigate Button */}
        <Button
          type="button"
          size="lg"
          className="h-12 w-full gap-2"
          onClick={onNavigate}
        >
          Go to Dashboard
          <RiArrowRightLine className="size-4" />
        </Button>

        {/* Manual Ingest Button (shown when not verified) */}
        {!isVerified && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-12 w-full gap-2"
            onClick={() => router.push(ROUTES.DASHBOARD.REPOSITORIES)}
          >
            <RiGithubFill className="size-5" />
            Manually Ingest Repos
          </Button>
        )}

        <p className="text-center text-sm leading-6 text-muted-foreground">
          {isVerified
            ? "You can now start using CodePilot with your connected repositories."
            : `Login with ${data.accountLogin ?? "your account"} and manually ingest your repositories.`}
        </p>
      </CardContent>
    </Card>
  )
}

/* ─── Error Card ────────────────────────────────────────────────────────── */

function ErrorCard({
  message,
  onRetry,
  onNavigate,
}: {
  message: string
  onRetry: () => void
  onNavigate: () => void
}) {
  const [isRetrying, setIsRetrying] = useState(false)

  const handleRetry = async () => {
    setIsRetrying(true)
    await onRetry()
    setIsRetrying(false)
  }

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="space-y-3 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/10">
          <RiCloseCircleLine className="size-7 text-destructive" />
        </div>

        <div className="space-y-1">
          <CardTitle className="text-2xl font-bold tracking-tight">
            Verification Failed
          </CardTitle>
          <CardDescription>{message}</CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <Separator />

        <Button
          type="button"
          size="lg"
          className="h-12 w-full gap-2"
          disabled={isRetrying}
          onClick={handleRetry}
        >
          {isRetrying ? (
            <>
              <RiLoader4Line className="size-4 animate-spin" />
              Retrying…
            </>
          ) : (
            <>
              <RiGithubFill className="size-5" />
              Retry Verification
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-12 w-full gap-2"
          onClick={onNavigate}
        >
          Go to Dashboard
          <RiArrowRightLine className="size-4" />
        </Button>

        <p className="text-center text-sm leading-6 text-muted-foreground">
          If this issue persists, try reinstalling the GitHub App from your
          repository settings.
        </p>
      </CardContent>
    </Card>
  )
}

/* ─── Detail Row ────────────────────────────────────────────────────────── */

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-muted/50 px-4 py-3">
      <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
        {icon}
        {label}
      </div>
      <span className="text-sm font-medium">{value}</span>
    </div>
  )
}
