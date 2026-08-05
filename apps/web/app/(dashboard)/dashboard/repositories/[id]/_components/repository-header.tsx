"use client"

import {
  RiLockLine,
  RiGlobalLine,
  RiArrowRightUpLine,
  RiArrowLeftLine,
  RiLoader4Line,
  RiRefreshLine,
  RiChat1Line,
  RiMore2Line,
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
import { RepoStatusBadge } from "./status-badge"
import { toast } from "sonner"
import { useRefreshRepositoryData } from "@/lib/react-query/repository/mutations"
import { useCurrentRepository } from "@/hooks/use-current-repository"

/**
 * Displays the current repository's identity, status, navigation actions, and repository-data controls.
 */
export function RepositoryHeader() {
  const router = useRouter()

  const { data: repository, isFetching } = useCurrentRepository()

  const { mutateAsync: refreshRepository } = useRefreshRepositoryData()

  const handleRefresh = async () => {
    if (!repository) return

    try {
      await refreshRepository(repository.id)

      toast.success("Repository data refreshed successfully.")
    } catch {
      toast.error("Failed to refresh repository data.")
    }
  }

  if (!repository) {
    return null
  }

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
            router.push(`/dashboard/repositories/${repository.id}/conversations`)
          }
          disabled={repository.status !== "READY"}
        >
          <RiChat1Line className="size-3.5" />
          Chat with Repository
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
            <DropdownMenuItem onClick={handleRefresh} disabled={isFetching}>
              {isFetching ? (
                <RiLoader4Line className="size-4 animate-spin" />
              ) : (
                <RiRefreshLine className="size-4" />
              )}
              Refresh Repository Data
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
