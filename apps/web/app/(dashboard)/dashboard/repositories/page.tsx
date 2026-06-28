"use client"
import {
  RiGitRepositoryLine,
  RiGitBranchLine,
  RiLockLine,
  RiGlobalLine,
  RiArrowRightUpLine,
  RiBookmarkLine,
  RiFileTextLine,
  RiPuzzleLine,
  RiTimeLine,
  RiLoader4Line,
  RiCheckLine,
  RiCloseLine,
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
import { Button } from "@repo/ui/components/button"
import { useRouter } from "next/navigation"
import { useRepositories } from "@/hooks/use-repositories"
import { useQueryClient } from "@tanstack/react-query"
import { repoQueryOptions } from "@/lib/react-query/repository/options"

const STATUS_CONFIG = {
  PENDING: { icon: RiTimeLine, label: "Pending", variant: "outline" as const },
  INGESTING: {
    icon: RiLoader4Line,
    label: "Ingesting",
    variant: "secondary" as const,
  },
  READY: { icon: RiCheckLine, label: "Ready", variant: "default" as const },
  FAILED: {
    icon: RiCloseLine,
    label: "Failed",
    variant: "destructive" as const,
  },
} as const

export default function RepositoriesPage() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const {
    data: repositories = [],
    isPending,
    isError,
    error,
  } = useRepositories()

  const prefetchRepository = async (repositoryId: string) => {
    await Promise.all([
      queryClient.prefetchQuery(repoQueryOptions.byId(repositoryId)),
      queryClient.prefetchQuery(repoQueryOptions.overview(repositoryId)),
      queryClient.prefetchQuery(repoQueryOptions.health(repositoryId)),
      queryClient.prefetchQuery(repoQueryOptions.ingestionStatus(repositoryId)),
    ])
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="font-medium text-destructive">
            Failed to load repositories.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Something went wrong."}
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Connected Repositories
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your connected repositories and their ingestion status.
        </p>
      </div>

      {isPending ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="w-full space-y-2">
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                  <Skeleton className="h-5 w-16" />
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </CardContent>
              <CardFooter className="flex items-center justify-between text-muted-foreground">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-12" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : repositories.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex size-12 items-center justify-center border bg-muted/50">
              <RiGitRepositoryLine className="size-6 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-sm font-semibold">
              No repositories connected
            </h3>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Connect your GitHub repositories to start getting AI-powered code
              reviews.
            </p>
            <Button
              variant="default"
              size="sm"
              className="mt-4"
              onClick={() => router.push("/dashboard/repositories")}
            >
              <RiGitRepositoryLine className="size-3.5" />
              Connect Repository
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {repositories.map((repo) => {
            const statusConfig = STATUS_CONFIG[repo.status]
            const StatusIcon = statusConfig.icon

            return (
              <Card
                key={repo.id}
                className="flex cursor-pointer flex-col transition-shadow hover:ring-2 hover:ring-primary/40"
                onMouseEnter={() => prefetchRepository(repo.id)}
                onFocus={() => prefetchRepository(repo.id)}
                onClick={() =>
                  router.push(`/dashboard/repositories/${repo.id}`)
                }
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        <RiBookmarkLine className="size-4 shrink-0 text-muted-foreground" />
                        <span className="truncate" title={repo.name}>
                          {repo.name}
                        </span>
                      </CardTitle>
                      {repo.description && (
                        <CardDescription className="line-clamp-2">
                          {repo.description}
                        </CardDescription>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <Badge variant={repo.isPrivate ? "secondary" : "outline"}>
                        {repo.isPrivate ? (
                          <RiLockLine className="size-3" />
                        ) : (
                          <RiGlobalLine className="size-3" />
                        )}
                        {repo.isPrivate ? "Private" : "Public"}
                      </Badge>
                      <Badge variant={statusConfig.variant}>
                        <StatusIcon
                          className={`size-3${repo.status === "INGESTING" ? "animate-spin" : ""}`}
                        />
                        {statusConfig.label}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div
                      className="flex items-center gap-1"
                      title="Total files"
                    >
                      <RiFileTextLine className="size-3.5 shrink-0" />
                      <span>{repo.totalFiles.toLocaleString()} files</span>
                    </div>
                    <div
                      className="flex items-center gap-1"
                      title="Total chunks"
                    >
                      <RiPuzzleLine className="size-3.5 shrink-0" />
                      <span>{repo.totalChunks.toLocaleString()} chunks</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex items-center justify-between text-muted-foreground">
                  <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-1">
                      <RiGitBranchLine className="size-3.5 shrink-0" />
                      <span className="max-w-20 truncate">
                        {repo.defaultBranch}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="size-2 shrink-0 rounded-full bg-blue-500" />
                      <span className="max-w-20 truncate">{repo.owner}</span>
                    </div>
                  </div>
                  <div
                    className="flex items-center gap-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-xs hover:text-foreground"
                    >
                      View
                      <RiArrowRightUpLine className="size-3" />
                    </a>
                  </div>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
