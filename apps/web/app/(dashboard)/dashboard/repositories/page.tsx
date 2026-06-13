import { RiGitRepositoryLine } from "@remixicon/react"
import { Card, CardContent } from "@repo/ui/components/card"

export default function RepositoriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Repositories</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your connected repositories and review settings.
        </p>
      </div>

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
    </div>
  )
}
