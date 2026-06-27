"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import {
  RiGitPullRequestLine,
  RiGitBranchLine,
  RiUserLine,
  RiArrowLeftLine,
  RiFileList2Line,
  RiSparklingLine,
  RiArrowRightLine,
} from "@remixicon/react"
import type { PullRequestWithReviewsResponse } from "@repo/shared/types/domain/pull-request/pull-request-response.types"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card"
import { Badge } from "@repo/ui/components/badge"
import { Skeleton } from "@repo/ui/components/skeleton"
import { Separator } from "@repo/ui/components/separator"
import { Button } from "@repo/ui/components/button"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/error-handler"
import { PullRequestService } from "@/hooks/services/pull-request"
import { useRepositoryStore } from "@/store/repository.store"
import { formatDate } from "../../../_lib/utils"

const PR_STATE_CONFIG = {
  open: { label: "Open", variant: "default" as const },
  closed: { label: "Closed", variant: "destructive" as const },
  merged: { label: "Merged", variant: "secondary" as const },
} as const

type PrState = keyof typeof PR_STATE_CONFIG

function getPrStateConfig(state: string) {
  const key = state.toLowerCase() as PrState
  return PR_STATE_CONFIG[key] ?? { label: state, variant: "outline" as const }
}

export default function PullRequestDetailPage() {
  const router = useRouter()
  const params = useParams<{ id: string; pullRequestId: string }>()
  const repositoryId = useRepositoryStore((s) => s.repositoryId)

  const [isLoading, setIsLoading] = useState(true)
  const [pullRequest, setPullRequest] =
    useState<PullRequestWithReviewsResponse | null>(null)

  useEffect(() => {
    if (!params.pullRequestId) return

    let isMounted = true

    async function fetchPullRequest() {
      try {
        const pr = await PullRequestService.getPullRequestById(
          params.pullRequestId
        )
        if (isMounted) {
          setPullRequest(pr)
        }
      } catch (error) {
        toast.error(getErrorMessage(error))
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }
    fetchPullRequest()

    return () => {
      isMounted = false
    }
  }, [params.pullRequestId])

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Header skeleton */}
        <div className="flex items-center gap-3">
          <Skeleton className="size-8" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-64" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>

        {/* Detail card skeleton */}
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-5 w-28" />
                </div>
              ))}
            </div>
            <Separator />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </CardContent>
        </Card>

        {/* Reviews skeleton */}
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between border p-4"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!pullRequest) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex size-12 items-center justify-center border bg-destructive/10">
              <RiGitPullRequestLine className="size-6 text-destructive" />
            </div>
            <h3 className="mt-4 text-sm font-semibold">
              Failed to load pull request
            </h3>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              The pull request could not be found or failed to load.
            </p>
            <div className="mt-4 flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  router.push(
                    `/dashboard/repositories/${repositoryId}/pull-requests`
                  )
                }
              >
                <RiArrowLeftLine className="size-3.5" />
                Back to Pull Requests
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => window.location.reload()}
              >
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const stateConfig = getPrStateConfig(pullRequest.state)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() =>
            router.push(
              `/dashboard/repositories/${repositoryId}/pull-requests`
            )
          }
          className="mt-0.5 shrink-0"
        >
          <RiArrowLeftLine className="size-4" />
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">
              {pullRequest.title}
            </h1>
            <Badge variant={stateConfig.variant}>{stateConfig.label}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            #{pullRequest.githubPrNumber} · by {pullRequest.authorLogin}
          </p>
        </div>
      </div>

      {/* Details Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiGitPullRequestLine className="size-4 text-muted-foreground" />
            Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">Author</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                <RiUserLine className="size-3.5 text-muted-foreground" />
                {pullRequest.authorLogin}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">State</p>
              <div className="mt-1">
                <Badge variant={stateConfig.variant}>{stateConfig.label}</Badge>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Source Branch</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                <RiGitBranchLine className="size-3.5 text-muted-foreground" />
                {pullRequest.sourceBranch}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Target Branch</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                <RiGitBranchLine className="size-3.5 text-muted-foreground" />
                {pullRequest.targetBranch}
              </p>
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">Opened At</p>
              <p className="mt-1 text-sm font-medium">
                {formatDate(pullRequest.openedAt)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Closed At</p>
              <p className="mt-1 text-sm font-medium">
                {formatDate(pullRequest.closedAt)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Merged At</p>
              <p className="mt-1 text-sm font-medium">
                {formatDate(pullRequest.mergedAt)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Created At</p>
              <p className="mt-1 text-sm font-medium">
                {formatDate(pullRequest.createdAt)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Description Card */}
      {pullRequest.description && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RiFileList2Line className="size-4 text-muted-foreground" />
              Description
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm leading-relaxed">
              {pullRequest.description}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Reviews Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiSparklingLine className="size-4 text-muted-foreground" />
            Reviews
          </CardTitle>
          <CardDescription>
            AI-generated code reviews for this pull request
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pullRequest.reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="flex size-10 items-center justify-center border bg-muted/50">
                <RiSparklingLine className="size-5 text-muted-foreground" />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                No reviews generated yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Reviews will appear here once they are generated for this pull
                request.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {pullRequest.reviews.map((review) => (
                <div
                  key={review.id}
                  className="flex cursor-pointer flex-col gap-3 border p-4 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"
                  onClick={() =>
                    router.push(
                      `/dashboard/repositories/${repositoryId}/pull-requests/${pullRequest.id}/reviews/${review.id}`
                    )
                  }
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary">
                      <RiSparklingLine className="size-3" />
                      {review.model ?? "AI"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(review.generatedAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>View review</span>
                    <RiArrowRightLine className="size-3.5" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        {pullRequest.reviews.length > 0 && (
          <CardFooter className="text-xs text-muted-foreground">
            Showing latest {pullRequest.reviews.length} review
            {pullRequest.reviews.length !== 1 ? "s" : ""}
          </CardFooter>
        )}
      </Card>
    </div>
  )
}
