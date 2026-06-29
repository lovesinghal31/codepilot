"use client"

import { useParams } from "next/navigation"
import {
  RiGitPullRequestLine,
  RiGitBranchLine,
  RiUserLine,
  RiArrowLeftLine,
  RiFileList2Line,
  RiSparklingLine,
  RiArrowRightLine,
  RiAlertLine,
  RiRefreshLine,
} from "@remixicon/react"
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
import { Button, buttonVariants } from "@repo/ui/components/button"
import { formatDate } from "../../../_lib/utils"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  pullRequestOptions,
  pullRequestReviewOptions,
} from "@/lib/react-query/pull-request/options"
import { useCallback } from "react"
import Link from "next/link"
import { cn } from "@repo/ui/lib/utils"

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
  const queryClient = useQueryClient()

  const { id: repositoryId, pullRequestId } = useParams<{
    id: string
    pullRequestId: string
  }>()

  const {
    data: pullRequest,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    ...pullRequestOptions.byId(pullRequestId),
    enabled: !!pullRequestId,
  })

  const prefetchReview = useCallback(
    (reviewId: string) => {
      void queryClient.prefetchQuery(pullRequestReviewOptions.byId(reviewId))
    },
    [queryClient]
  )

  if (isPending) {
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

  if (isError) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardHeader className="items-center text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <RiAlertLine className="size-6 text-destructive" />
          </div>

          <CardTitle>Failed to load pull request</CardTitle>

          <CardDescription>
            {error instanceof Error
              ? error.message
              : "Something went wrong while loading this pull request."}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex justify-center gap-3">
          <Link
            href={`/dashboard/repositories/${repositoryId}/pull-requests`}
            className={buttonVariants({ variant: "outline" })}
            aria-label="Back to pull requests"
          >
            <RiArrowLeftLine className="size-4" />
            Back
          </Link>

          <Button onClick={() => void refetch()} disabled={isFetching}>
            <RiRefreshLine
              className={cn("size-4", isFetching && "animate-spin")}
            />
            {isFetching ? "Retrying..." : "Try Again"}
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!pullRequest) {
    return null
  }

  const stateConfig = getPrStateConfig(pullRequest.state)

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
          <CardHeader>
            <div className="flex items-start gap-3">
              <Link
                href={`/dashboard/repositories/${repositoryId}/pull-requests`}
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon-sm" }),
                  "mt-0.5 shrink-0"
                )}
                aria-label="Back to pull requests"
              >
                <RiArrowLeftLine className="size-4" />
              </Link>

              <div className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2">
                  <CardTitle className="text-2xl leading-tight">
                    {pullRequest.title}
                  </CardTitle>

                  <CardDescription className="flex flex-wrap items-center gap-2">
                    <span>#{pullRequest.githubPrNumber}</span>
                    <span>•</span>
                    <span>by {pullRequest.authorLogin}</span>
                  </CardDescription>
                </div>

                <Badge variant={stateConfig.variant} className="w-fit shrink-0">
                  {stateConfig.label}
                </Badge>
              </div>
            </div>
          </CardHeader>
        </Card>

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
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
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
                <Link
                  key={review.id}
                  href={`/dashboard/repositories/${repositoryId}/pull-requests/${pullRequest.id}/reviews/${review.id}`}
                  className="block"
                  onMouseEnter={() => void prefetchReview(review.id)}
                  onFocus={() => void prefetchReview(review.id)}
                  aria-label={`View ${review.model ?? "AI"} review generated ${formatDate(review.generatedAt)}`}
                >
                  <Card className="group cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-muted/30 hover:shadow-md hover:ring-2 hover:ring-primary/20">
                    <CardHeader className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <CardTitle className="flex items-center gap-2 text-base">
                            <Badge variant="secondary" className="gap-1">
                              <RiSparklingLine className="size-3" />
                              {review.model ?? "AI"}
                            </Badge>
                          </CardTitle>

                          <CardDescription className="mt-2">
                            Generated {formatDate(review.generatedAt)}
                          </CardDescription>
                        </div>

                        <RiArrowRightLine className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1" />
                      </div>
                    </CardHeader>

                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        View the complete AI-generated review, including
                        summary, detected issues, suggestions, and overall
                        analysis.
                      </p>
                    </CardContent>

                    <CardFooter className="justify-between border-t">
                      <span className="text-muted-foreground">
                        AI Code Review
                      </span>

                      <div className="flex items-center gap-1 text-primary">
                        <span>View Review</span>
                        <RiArrowRightLine className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </div>
                    </CardFooter>
                  </Card>
                </Link>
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
