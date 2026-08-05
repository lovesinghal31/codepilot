"use client"

import { useParams } from "next/navigation"
import {
  RiSparklingLine,
  RiArrowLeftLine,
  RiTimeLine,
  RiCpuLine,
} from "@remixicon/react"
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
import { Button, buttonVariants } from "@repo/ui/components/button"
import { formatDate } from "../../../../../_lib/utils"
import { ChatMarkdown } from "../../../../../conversations/_components/chat-markdown"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { pullRequestReviewOptions } from "@/lib/react-query/pull-request/options"
import { cn } from "@repo/ui/lib/utils"

export default function PullRequestReviewDetailPage() {
  const params = useParams<{
    id: string
    pullRequestId: string
    reviewId: string
  }>()

  const {
    data: review,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    ...pullRequestReviewOptions.byId(params.reviewId),
    enabled: !!params.reviewId,
  })

  if (isPending) {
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

  if (isError) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardHeader className="items-center text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <RiSparklingLine className="size-6 text-destructive" />
          </div>

          <CardTitle>Failed to load review</CardTitle>

          <CardDescription>
            {error instanceof Error
              ? error.message
              : "Something went wrong while loading this review."}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex justify-center gap-3">
          <Link
            href={`/dashboard/repositories/${params.id}/pull-requests/${params.pullRequestId}`}
            className={buttonVariants({
              variant: "outline",
            })}
          >
            <RiArrowLeftLine className="size-4" />
            Back
          </Link>

          <Button onClick={() => void refetch()} disabled={isFetching}>
            <RiSparklingLine
              className={`size-4 ${isFetching ? "animate-spin" : ""}`}
            />

            {isFetching ? "Retrying..." : "Try Again"}
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!review) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link
          href={`/dashboard/repositories/${params.id}/pull-requests/${params.pullRequestId}`}
          className={cn(
            buttonVariants({
              variant: "ghost",
              size: "icon-sm",
            }),
            "mt-0.5 shrink-0"
          )}
        >
          <RiArrowLeftLine className="size-4" />
        </Link>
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
