"use client"

import {
  RiLockLine,
  RiGlobalLine,
  RiArrowRightUpLine,
  RiArrowLeftLine,
  RiLoader4Line,
  RiRefreshLine,
  RiPlayLine,
  RiChat1Line,
  RiSparklingLine,
  RiMore2Line,
  RiHeartLine,
} from "@remixicon/react"
import { Badge } from "@repo/ui/components/badge"
import { Button } from "@repo/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu"
import { useRouter } from "next/navigation"
import { useRepositoryStore } from "@/store/repository.store"
import { useRepositoryActions } from "@/hooks/use-repository-actions"
import { RepoStatusBadge } from "./status-badge"

export function RepositoryHeader() {
  const router = useRouter()
  const repository = useRepositoryStore((s) => s.repository)
  const repositoryId = useRepositoryStore((s) => s.repositoryId)
  const isIngesting = useRepositoryStore((s) => s.isIngesting)
  const isLatestStatusLoading = useRepositoryStore(
    (s) => s.isLatestStatusLoading
  )
  const isOverviewLoading = useRepositoryStore((s) => s.isOverviewLoading)
  const isHealthLoading = useRepositoryStore((s) => s.isHealthLoading)

  const {
    handleIngestRepository,
    handleFetchLatestStatus,
    fetchOverview,
    fetchHealth,
  } = useRepositoryActions()

  if (!repository || !repositoryId) return null

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => router.push("/dashboard/repositories")}
          className="mt-0.5 shrink-0"
        >
          <RiArrowLeftLine className="size-4" />
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">
              {repository.name}
            </h1>
            <Badge variant={repository.isPrivate ? "secondary" : "outline"}>
              {repository.isPrivate ? (
                <RiLockLine className="size-3" />
              ) : (
                <RiGlobalLine className="size-3" />
              )}
              {repository.isPrivate ? "Private" : "Public"}
            </Badge>
            <RepoStatusBadge status={repository.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {repository.fullName}
            {repository.description && ` — ${repository.description}`}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            router.push(`/dashboard/repositories/${repositoryId}/chat`)
          }
          disabled={repository.status !== "READY"}
        >
          <RiChat1Line className="size-3.5" />
          Chat with Repository
        </Button>
        <Button
          variant="default"
          size="sm"
          onClick={handleIngestRepository}
          disabled={isIngesting || repository.status === "INGESTING"}
        >
          {isIngesting ? (
            <RiLoader4Line className="size-3.5 animate-spin" />
          ) : (
            <RiPlayLine className="size-3.5" />
          )}
          {isIngesting ? "Starting…" : "Ingest Repository"}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="outline" size="icon-sm">
                <RiMore2Line className="size-4" />
              </Button>
            }
          />
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={handleFetchLatestStatus}
              disabled={isLatestStatusLoading}
            >
              {isLatestStatusLoading ? (
                <RiLoader4Line className="size-3.5 animate-spin" />
              ) : (
                <RiRefreshLine className="size-3.5" />
              )}
              {isLatestStatusLoading ? "Fetching…" : "Fetch Latest Status"}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={fetchOverview}
              disabled={isOverviewLoading}
            >
              {isOverviewLoading ? (
                <RiLoader4Line className="size-3.5 animate-spin" />
              ) : (
                <RiSparklingLine className="size-3.5" />
              )}
              {isOverviewLoading ? "Fetching…" : "Fetch Overview"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={fetchHealth} disabled={isHealthLoading}>
              {isHealthLoading ? (
                <RiLoader4Line className="size-3.5 animate-spin" />
              ) : (
                <RiHeartLine className="size-3.5" />
              )}
              {isHealthLoading ? "Fetching…" : "Fetch Health"}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                window.open(repository.url, "_blank", "noreferrer")
              }
            >
              <RiArrowRightUpLine className="size-3.5" />
              View on GitHub
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
