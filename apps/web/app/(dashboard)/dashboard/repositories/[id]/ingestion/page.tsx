"use client"

import {
  RiTimeLine,
  RiLoader4Line,
  RiCheckLine,
  RiCloseLine,
  RiRefreshLine,
  RiPlayLine,
  RiFileTextLine,
  RiPuzzleLine,
  RiGitBranchLine,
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
import { RepoStatusBadge, IngestionStatusBadge } from "../_components/status-badge"
import { formatDate, formatDuration, INGESTION_STATUS_CONFIG } from "../_lib/utils"

export default function RepositoryIngestionPage() {
  const repository = useRepositoryStore((s) => s.repository)
  const isIngesting = useRepositoryStore((s) => s.isIngesting)
  const ingestResult = useRepositoryStore((s) => s.ingestResult)
  const isLatestStatusLoading = useRepositoryStore((s) => s.isLatestStatusLoading)
  const latestIngestionStatus = useRepositoryStore((s) => s.latestIngestionStatus)

  if (!repository) return null

  return (
    <>
      {/* Latest Ingestion Status Card */}
      {(isLatestStatusLoading || latestIngestionStatus) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RiRefreshLine className="size-4 text-muted-foreground" />
              Latest Ingestion Status
            </CardTitle>
            <CardDescription>
              Real-time status fetched from the server
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLatestStatusLoading ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-5 w-28" />
                    </div>
                  ))}
                </div>
                <Separator />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-5 w-28" />
                    </div>
                  ))}
                </div>
              </div>
            ) : latestIngestionStatus ? (
              <div className="space-y-4">
                {/* Repository-level status */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Repository Status
                    </p>
                    <div className="mt-1">
                      <RepoStatusBadge status={latestIngestionStatus.repositoryStatus} />
                    </div>
                  </div>
                  {latestIngestionStatus.ingestion && (
                    <>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Ingestion Status
                        </p>
                        <div className="mt-1">
                          <IngestionStatusBadge status={latestIngestionStatus.ingestion.status} />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Duration
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {formatDuration(
                            latestIngestionStatus.ingestion.durationMs
                          )}
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {latestIngestionStatus.ingestion && (
                  <>
                    <Separator />
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Files Scanned
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                          <RiFileTextLine className="size-3.5 text-muted-foreground" />
                          {latestIngestionStatus.ingestion.filesScanned.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Chunks Created
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                          <RiPuzzleLine className="size-3.5 text-muted-foreground" />
                          {latestIngestionStatus.ingestion.chunksCreated.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Started At
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {formatDate(
                            latestIngestionStatus.ingestion.startedAt
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Completed At
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {formatDate(
                            latestIngestionStatus.ingestion.completedAt
                          )}
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {!latestIngestionStatus.ingestion && (
                  <div className="flex flex-col items-center justify-center py-6 text-center">
                    <div className="flex size-10 items-center justify-center border bg-muted/50">
                      <RiTimeLine className="size-5 text-muted-foreground" />
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                      No ingestion has been run yet for this repository
                    </p>
                  </div>
                )}

                {/* Ingestion error */}
                {latestIngestionStatus.ingestion?.error && (
                  <>
                    <Separator />
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-destructive">
                        Ingestion Error
                      </p>
                      <pre className="overflow-x-auto rounded-none bg-destructive/5 p-3 text-xs text-destructive">
                        {latestIngestionStatus.ingestion.error}
                      </pre>
                    </div>
                  </>
                )}
              </div>
            ) : null}
          </CardContent>
        </Card>
      )}

      {/* Ingestion Triggered Result */}
      {(isIngesting || ingestResult) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RiPlayLine className="size-4 text-muted-foreground" />
              Ingestion Triggered
            </CardTitle>
            <CardDescription>
              Result of the latest ingestion request
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isIngesting ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-5 w-28" />
                    </div>
                  ))}
                </div>
              </div>
            ) : ingestResult ? (
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <div className="mt-1">
                    <Badge
                      variant={
                        ingestResult.status === "QUEUED"
                          ? "outline"
                          : ingestResult.status === "RUNNING"
                            ? "secondary"
                            : ingestResult.status === "SUCCESS"
                              ? "default"
                              : ingestResult.status === "FAILED"
                                ? "destructive"
                                : "outline"
                      }
                    >
                      {ingestResult.status === "QUEUED" && (
                        <RiTimeLine className="size-3" />
                      )}
                      {ingestResult.status === "RUNNING" && (
                        <RiLoader4Line className="size-3 animate-spin" />
                      )}
                      {ingestResult.status === "SUCCESS" && (
                        <RiCheckLine className="size-3" />
                      )}
                      {ingestResult.status === "FAILED" && (
                        <RiCloseLine className="size-3" />
                      )}
                      {ingestResult.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Ingestion ID</p>
                  <p className="mt-1 font-mono text-xs font-medium">
                    {ingestResult.ingestionId}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Repository ID</p>
                  <p className="mt-1 font-mono text-xs font-medium">
                    {ingestResult.repositoryId}
                  </p>
                </div>
              </div>
            ) : null}
          </CardContent>
          {ingestResult && (
            <CardFooter className="text-xs text-muted-foreground">
              Use &ldquo;Fetch Latest Status&rdquo; to track ingestion progress
            </CardFooter>
          )}
        </Card>
      )}

      {/* Ingestion History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiTimeLine className="size-4 text-muted-foreground" />
            Ingestion History
          </CardTitle>
          <CardDescription>
            Recent ingestion runs for this repository
          </CardDescription>
        </CardHeader>
        <CardContent>
          {repository.ingestion.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="flex size-10 items-center justify-center border bg-muted/50">
                <RiTimeLine className="size-5 text-muted-foreground" />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                No ingestion runs yet
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {repository.ingestion.map((ingestion) => {
                const ingestionConfig =
                  INGESTION_STATUS_CONFIG[ingestion.status]
                const IngestionIcon = ingestionConfig.icon

                return (
                  <div
                    key={ingestion.id}
                    className="flex flex-col gap-3 border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant={ingestionConfig.variant}>
                        <IngestionIcon
                          className={`size-3${ingestion.status === "RUNNING" ? " animate-spin" : ""}`}
                        />
                        {ingestionConfig.label}
                      </Badge>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <RiGitBranchLine className="size-3" />
                        {ingestion.branch}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span title="Files scanned">
                        {ingestion.filesScanned} scanned
                      </span>
                      <span title="Files parsed">
                        {ingestion.filesParsed} parsed
                      </span>
                      <span title="Chunks created">
                        {ingestion.chunksCreated} chunks
                      </span>
                      <span title="Duration">
                        {formatDuration(ingestion.durationMs)}
                      </span>
                      <span>{formatDate(ingestion.createdAt)}</span>
                    </div>
                  </div>
                )
              })}
              {repository.ingestion.some((i) => i.error) && (
                <>
                  <Separator className="my-2" />
                  {repository.ingestion
                    .filter((i) => i.error)
                    .map((i) => (
                      <div key={`err-${i.id}`} className="space-y-1">
                        <p className="text-xs font-medium text-destructive">
                          Error in run {formatDate(i.createdAt)}
                        </p>
                        <pre className="overflow-x-auto rounded-none bg-destructive/5 p-2 text-xs text-destructive">
                          {i.error}
                          {i.errorStack && `\n\n${i.errorStack}`}
                        </pre>
                      </div>
                    ))}
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}
