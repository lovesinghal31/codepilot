"use client"
import {
  RiGitRepositoryLine,
  RiGitBranchLine,
  RiLockLine,
  RiGlobalLine,
  RiArrowRightUpLine,
  RiBookmarkLine,
} from "@remixicon/react"
import type { GithubRepository } from "@repo/shared/schemas/github"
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
import { useEffect, useState } from "react"
import { RepoService } from "@/hooks/services/repo"
import { ROUTES } from "@/constants/routes"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/error-handler"

export default function RepositoriesPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [connectingRepoId, setConnectingRepoId] = useState<number | null>(null)
  const [repositories, setRepositories] = useState<GithubRepository[]>([])
  const [connectedRepos, setConnectedRepos] = useState<Map<number, string>>(
    new Map()
  )
  useEffect(() => {
    let isMounted = true
    async function fetchRepositories() {
      try {
        const repos = await RepoService.discoverRepositories()
        if (!repos.length) {
          router.push(ROUTES.DASHBOARD.ROOT)
          return
        }
        if (isMounted) {
          setRepositories(repos)
        }
      } catch (error) {
        toast.error(getErrorMessage(error))
        router.push(ROUTES.DASHBOARD.ROOT)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }
    fetchRepositories()

    return () => {
      isMounted = false
    }
  }, [router])
  const handleConnectRepository = async (githubRepoId: number) => {
    try {
      setConnectingRepoId(githubRepoId)
      const result = await RepoService.connectRepository({ githubRepoId })
      setConnectedRepos((prev) => new Map(prev).set(githubRepoId, result.repositoryId))
      toast.success(
        result.alreadyExists
          ? "Repository already connected"
          : "Connected to repository successfully!"
      )
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setConnectingRepoId(null)
    }
  }
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Repositories</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your connected repositories and review settings.
        </p>
      </div>

      {isLoading ? (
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
              <CardContent className="flex-1" />
              <CardFooter className="flex items-center justify-between text-muted-foreground">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-24" />
                </div>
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
              Connect your GitHub, GitLab, or Bitbucket repositories to start
              getting AI-powered code reviews.
            </p>
            <button
              type="button"
              className="mt-4 inline-flex h-8 items-center gap-1.5 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <RiGitRepositoryLine className="size-3.5" />
              Connect Repository
            </button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {repositories.map((repo) => (
            <Card
              key={repo.id}
              className={`flex flex-col${connectedRepos.has(repo.id) ? " cursor-pointer transition-shadow hover:ring-2 hover:ring-primary/40" : ""}`}
              onClick={() => {
                const repoId = connectedRepos.get(repo.id)
                if (repoId) router.push(`/dashboard/repositories/${repoId}`)
              }}
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      <RiBookmarkLine className="size-4 shrink-0 text-muted-foreground" />
                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate hover:underline"
                        title={repo.name}
                      >
                        {repo.name}
                      </a>
                    </CardTitle>
                    {repo.description && (
                      <CardDescription className="line-clamp-2">
                        {repo.description}
                      </CardDescription>
                    )}
                  </div>
                  <Badge variant={repo.private ? "secondary" : "outline"}>
                    {repo.private ? (
                      <RiLockLine className="size-3" />
                    ) : (
                      <RiGlobalLine className="size-3" />
                    )}
                    {repo.private ? "Private" : "Public"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1" />
              <CardFooter className="flex items-center justify-between text-muted-foreground">
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1">
                    <RiGitBranchLine className="size-3.5 shrink-0" />
                    <span className="max-w-20 truncate">
                      {repo.default_branch}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="size-2 shrink-0 rounded-full bg-blue-500" />
                    <span className="max-w-20 truncate">
                      {repo.owner.login}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 text-xs hover:text-foreground"
                  >
                    View
                    <RiArrowRightUpLine className="size-3" />
                  </a>
                  <Button
                    variant={connectedRepos.has(repo.id) ? "ghost" : "secondary"}
                    size="xs"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleConnectRepository(repo.id)
                    }}
                    disabled={connectingRepoId === repo.id || connectedRepos.has(repo.id)}
                  >
                    {connectedRepos.has(repo.id) ? "Connected" : connectingRepoId === repo.id ? "Connecting…" : "Connect"}
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
