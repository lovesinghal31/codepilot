"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import {
  RiSparklingLine,
  RiArrowLeftLine,
  RiTimeLine,
  RiCpuLine,
} from "@remixicon/react"
import type { PullRequestReviewByIdResponse } from "@repo/shared/types/domain/pull-request/pull-request-response.types"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@repo/ui/components/card"
import { Badge } from "@repo/ui/components/badge"
import { Skeleton } from "@repo/ui/components/skeleton"
import { Separator } from "@repo/ui/components/separator"
import { Button } from "@repo/ui/components/button"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/error-handler"
import { PullRequestService } from "@/hooks/services/pull-request"
import { useRepositoryStore } from "@/store/repository.store"
import { formatDate } from "../../../../../_lib/utils"
import { ChatMarkdown } from "../../../../../chat/_components/chat-markdown"

export default function PullRequestReviewDetailPage() {
  const router = useRouter()
  const params = useParams<{
    id: string
    pullRequestId: string
    reviewId: string
  }>()
  const repositoryId = useRepositoryStore((s) => s.repositoryId)

  const [isLoading, setIsLoading] = useState(true)
  const [review, setReview] = useState<PullRequestReviewByIdResponse | null>(
    null
  )

  useEffect(() => {
    if (!params.reviewId) return

    let isMounted = true

    async function fetchReview() {
      try {
        const data = await PullRequestService.getPullRequestReviewById(
          params.reviewId
        )
        if (isMounted) {
          setReview(data)
        }
      } catch (error) {
        toast.error(getErrorMessage(error))
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }
    fetchReview()

    return () => {
      isMounted = false
    }
  }, [params.reviewId])

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Header skeleton */}
        <div className="flex items-center gap-3">
          <Skeleton className="size-8" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>

        {/* Meta card skeleton */}
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-24" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-5 w-28" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Review content skeleton */}
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-32" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!review) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex size-12 items-center justify-center border bg-destructive/10">
              <RiSparklingLine className="size-6 text-destructive" />
            </div>
            <h3 className="mt-4 text-sm font-semibold">
              Failed to load review
            </h3>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              The review could not be found or failed to load.
            </p>
            <div className="mt-4 flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  router.push(
                    `/dashboard/repositories/${repositoryId}/pull-requests/${params.pullRequestId}`
                  )
                }
              >
                <RiArrowLeftLine className="size-3.5" />
                Back to Pull Request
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() =>
            router.push(
              `/dashboard/repositories/${repositoryId}/pull-requests/${params.pullRequestId}`
            )
          }
          className="mt-0.5 shrink-0"
        >
          <RiArrowLeftLine className="size-4" />
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Review</h1>
            <Badge variant="secondary">
              <RiSparklingLine className="size-3" />
              {review.model ?? "AI"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Generated {formatDate(review.generatedAt)}
          </p>
        </div>
      </div>

      {/* Metadata Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiSparklingLine className="size-4 text-muted-foreground" />
            Review Metadata
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted-foreground">Model</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                <RiCpuLine className="size-3.5 text-muted-foreground" />
                {review.model ?? "Unknown"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Generated At</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                <RiTimeLine className="size-3.5 text-muted-foreground" />
                {formatDate(review.generatedAt)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Created At</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                <RiTimeLine className="size-3.5 text-muted-foreground" />
                {formatDate(review.createdAt)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Review Content Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiSparklingLine className="size-4 text-muted-foreground" />
            Review Content
          </CardTitle>
          <CardDescription>
            Full AI-generated review for this pull request
          </CardDescription>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <ChatMarkdown content={review.review} />
          </div>
        </CardContent>
        <CardFooter className="text-xs text-muted-foreground">
          Review generated {formatDate(review.generatedAt)}
          {review.githubReviewId
            ? ` · GitHub Review #${review.githubReviewId}`
            : ""}
        </CardFooter>
      </Card>
    </div>
  )
}
