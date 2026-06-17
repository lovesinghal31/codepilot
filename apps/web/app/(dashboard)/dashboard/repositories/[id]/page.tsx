"use client"

import {
  RiGitRepositoryLine,
  RiGitBranchLine,
  RiFileTextLine,
  RiPuzzleLine,
  RiErrorWarningLine,
  RiStackLine,
  RiLayoutGridLine,
  RiRouteLine,
  RiDoorOpenLine,
  RiSparklingLine,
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
import { useRepositoryStore } from "@/store/repository.store"
import { formatDate } from "./_lib/utils"

export default function RepositoryOverviewPage() {
  const repository = useRepositoryStore((s) => s.repository)
  const isOverviewLoading = useRepositoryStore((s) => s.isOverviewLoading)
  const overview = useRepositoryStore((s) => s.overview)

  if (!repository) return null

  return (
    <>
      {/* Overview Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiGitRepositoryLine className="size-4 text-muted-foreground" />
            Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">Owner</p>
              <p className="mt-1 text-sm font-medium">{repository.owner}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Provider</p>
              <p className="mt-1 text-sm font-medium">{repository.provider}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Default Branch</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                <RiGitBranchLine className="size-3.5 text-muted-foreground" />
                {repository.defaultBranch}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Visibility</p>
              <p className="mt-1 text-sm font-medium">
                {repository.visibility}
              </p>
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">Total Files</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                <RiFileTextLine className="size-3.5 text-muted-foreground" />
                {repository.totalFiles.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Chunks</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                <RiPuzzleLine className="size-3.5 text-muted-foreground" />
                {repository.totalChunks.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Last Ingested</p>
              <p className="mt-1 text-sm font-medium">
                {formatDate(repository.lastIngestedAt)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Last Synced</p>
              <p className="mt-1 text-sm font-medium">
                {formatDate(repository.lastSyncedAT)}
              </p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="text-xs text-muted-foreground">
          Created {formatDate(repository.createdAt)} · Updated{" "}
          {formatDate(repository.updatedAt)}
        </CardFooter>
      </Card>

      {/* AI-Generated Overview */}
      {(isOverviewLoading || overview) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RiSparklingLine className="size-4 text-muted-foreground" />
              AI-Generated Overview
            </CardTitle>
            <CardDescription>
              Automatically generated summary of the repository
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isOverviewLoading ? (
              <div className="space-y-6">
                {/* Summary skeleton */}
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
                <Separator />
                {/* Architecture skeleton */}
                <div className="space-y-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
                <Separator />
                {/* Tags skeleton */}
                <div className="grid gap-6 sm:grid-cols-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <div className="flex flex-wrap gap-1.5">
                        {Array.from({ length: 3 }).map((_, j) => (
                          <Skeleton key={j} className="h-5 w-16" />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : overview ? (
              <div className="space-y-6">
                {/* Summary */}
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Summary
                  </p>
                  <p className="text-sm leading-relaxed">
                    {overview.summary}
                  </p>
                </div>

                {/* Architecture */}
                {overview.architecture && (
                  <>
                    <Separator />
                    <div className="space-y-1.5">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        <RiLayoutGridLine className="size-3" />
                        Architecture
                      </p>
                      <p className="text-sm leading-relaxed">
                        {overview.architecture}
                      </p>
                    </div>
                  </>
                )}

                <Separator />

                {/* Tech Stack, Main Modules, Patterns, Entry Points */}
                <div className="grid gap-6 sm:grid-cols-2">
                  {/* Tech Stack */}
                  {Array.isArray(overview.techStack) &&
                    (overview.techStack as string[]).length > 0 && (
                      <div className="space-y-2">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          <RiStackLine className="size-3" />
                          Tech Stack
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {(overview.techStack as string[]).map(
                            (tech, i) => (
                              <Badge
                                key={i}
                                variant="secondary"
                              >
                                {tech}
                              </Badge>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {/* Main Modules */}
                  {Array.isArray(overview.mainModules) &&
                    (overview.mainModules as string[]).length > 0 && (
                      <div className="space-y-2">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          <RiPuzzleLine className="size-3" />
                          Main Modules
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {(overview.mainModules as string[]).map(
                            (mod, i) => (
                              <Badge
                                key={i}
                                variant="outline"
                              >
                                {mod}
                              </Badge>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {/* Patterns */}
                  {Array.isArray(overview.patterns) &&
                    (overview.patterns as string[]).length > 0 && (
                      <div className="space-y-2">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          <RiRouteLine className="size-3" />
                          Patterns
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {(overview.patterns as string[]).map(
                            (pattern, i) => (
                              <Badge
                                key={i}
                                variant="outline"
                              >
                                {pattern}
                              </Badge>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {/* Entry Points */}
                  {Array.isArray(overview.entryPoints) &&
                    (overview.entryPoints as string[]).length > 0 && (
                      <div className="space-y-2">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          <RiDoorOpenLine className="size-3" />
                          Entry Points
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {(overview.entryPoints as string[]).map(
                            (entry, i) => (
                              <Badge
                                key={i}
                                variant="outline"
                              >
                                {entry}
                              </Badge>
                            )
                          )}
                        </div>
                      </div>
                    )}
                </div>
              </div>
            ) : null}
          </CardContent>
          {overview && (
            <CardFooter className="text-xs text-muted-foreground">
              Generated {formatDate(overview.generatedAt)}
            </CardFooter>
          )}
        </Card>
      )}

      {/* Error card (if any) */}
      {repository.lastError && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <RiErrorWarningLine className="size-4" />
              Last Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-none bg-destructive/5 p-3 text-xs text-destructive">
              {repository.lastError}
            </pre>
          </CardContent>
        </Card>
      )}
    </>
  )
}
