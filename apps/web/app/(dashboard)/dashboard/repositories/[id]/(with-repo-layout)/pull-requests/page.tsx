"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  RiGitPullRequestLine,
  RiGitBranchLine,
  RiUserLine,
  RiArrowRightLine,
  RiTimeLine,
  RiGitMergeLine,
  RiCloseLine,
} from "@remixicon/react"
import type { PullRequestsByRepositoryIdResponse } from "@repo/shared/types/domain/pull-request/pull-request-response.types"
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
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/error-handler"
import { PullRequestService } from "@/hooks/services/pull-request"
import { formatDate } from "../../_lib/utils"
import { useCurrentRepository } from "@/hooks/use-current-repository"

const TITLE_MAX_LENGTH = 40

function truncateTitle(title: string) {
  if (title.length <= TITLE_MAX_LENGTH) return title
  return title.slice(0, TITLE_MAX_LENGTH) + "…"
}

const PR_STATE_CONFIG = {
  open: {
    label: "Open",
    icon: RiGitPullRequestLine,
    variant: "default" as const,
  },
  closed: {
    label: "Closed",
    icon: RiCloseLine,
    variant: "destructive" as const,
  },
  merged: {
    label: "Merged",
    icon: RiGitMergeLine,
    variant: "secondary" as const,
  },
} as const

type PrState = keyof typeof PR_STATE_CONFIG

function getPrStateConfig(state: string) {
  const key = state.toLowerCase() as PrState
  return (
    PR_STATE_CONFIG[key] ?? {
      label: state,
      icon: RiGitPullRequestLine,
      variant: "outline" as const,
    }
  )
}

export default function PullRequestsPage() {
  const router = useRouter()
  const { data: repository } = useCurrentRepository()

  const [isLoading, setIsLoading] = useState(true)
  const [pullRequests, setPullRequests] =
    useState<PullRequestsByRepositoryIdResponse>([])

  useEffect(() => {
    const repositoryId = repository?.id

    if (!repositoryId) {
      return
    }

    let isMounted = true

    async function fetchPullRequests() {
      try {
        const prs = await PullRequestService.getPullRequestsByRepositoryId(
          repositoryId ?? ""
        )

        if (isMounted) {
          setPullRequests(prs)
        }
      } catch (error) {
        toast.error(getErrorMessage(error))
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void fetchPullRequests()

    return () => {
      isMounted = false
    }
  }, [repository?.id])

  if (!repository) return null

  return (
    <>
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="w-full space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                  <Skeleton className="h-5 w-16" />
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </CardContent>
              <CardFooter className="flex items-center justify-between text-muted-foreground">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-16" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : pullRequests.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex size-12 items-center justify-center border bg-muted/50">
              <RiGitPullRequestLine className="size-6 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-sm font-semibold">
              No pull requests found
            </h3>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Pull requests will appear here once they are created for this
              repository.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {pullRequests.map((pr) => {
            const stateConfig = getPrStateConfig(pr.state)
            const StateIcon = stateConfig.icon

            return (
              <Card
                key={pr.id}
                className="group flex cursor-pointer flex-col transition-shadow hover:ring-2 hover:ring-primary/40"
                onClick={() =>
                  router.push(
                    `/dashboard/repositories/${repository.id}/pull-requests/${pr.id}`
                  )
                }
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <CardTitle
                        className="flex items-center gap-2"
                        title={pr.title}
                      >
                        <RiGitPullRequestLine className="size-4 shrink-0 text-muted-foreground" />
                        {truncateTitle(pr.title)}
                      </CardTitle>
                      <CardDescription className="text-xs">
                        #{pr.githubPrNumber}
                      </CardDescription>
                    </div>
                    <Badge
                      variant={stateConfig.variant}
                      title={stateConfig.label}
                    >
                      <StateIcon className="size-3" />
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                    <div
                      className="flex items-center gap-1"
                      title={`Author: ${pr.authorLogin}`}
                    >
                      <RiUserLine className="size-3.5 shrink-0" />
                      <span className="max-w-24 truncate">
                        {pr.authorLogin}
                      </span>
                    </div>
                    <div
                      className="flex items-center gap-1"
                      title={`${pr.sourceBranch} → ${pr.targetBranch}`}
                    >
                      <RiGitBranchLine className="size-3.5 shrink-0" />
                      <span className="max-w-32 truncate">
                        {pr.sourceBranch} → {pr.targetBranch}
                      </span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex items-center justify-between text-muted-foreground">
                  <div className="flex items-center gap-1 text-xs">
                    <RiTimeLine className="size-3.5 shrink-0" />
                    <span>{formatDate(pr.openedAt)}</span>
                  </div>
                  <RiArrowRightLine className="size-3.5 text-muted-foreground/50 transition-transform duration-200 group-hover:translate-x-0.5" />
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}
    </>
  )
}
