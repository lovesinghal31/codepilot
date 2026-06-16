"use client"

import {
  RiGitRepositoryLine,
  RiGitBranchLine,
  RiLockLine,
  RiGlobalLine,
  RiArrowRightUpLine,
  RiArrowLeftLine,
  RiFileTextLine,
  RiPuzzleLine,
  RiTimeLine,
  RiLoader4Line,
  RiCheckLine,
  RiCloseLine,
  RiErrorWarningLine,
  RiRefreshLine,
  RiPlayLine,
  RiChat1Line,
  RiStackLine,
  RiLayoutGridLine,
  RiRouteLine,
  RiDoorOpenLine,
  RiSparklingLine,
  RiSearchLine,
  RiCodeLine,
  RiFileCopyLine,
} from "@remixicon/react"
import type {
  DbRepositoryWithIngestion,
  LatestIngestionStatusResponse,
  RepositoryOverviewResponse,
} from "@repo/shared/types/Repository"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card"
import { Badge } from "@repo/ui/components/badge"
import { Button } from "@repo/ui/components/button"
import { Skeleton } from "@repo/ui/components/skeleton"
import { Separator } from "@repo/ui/components/separator"
import { Input } from "@repo/ui/components/input"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@repo/ui/components/accordion"
import { useParams, useRouter } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { RepoService } from "@/hooks/services/repo"
import { SearchService } from "@/hooks/services/search"
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/error-handler"
import type { SemanticSearchResult } from "@repo/shared/types/semantic-search"
import hljs from "highlight.js"
import "./search-highlight.css"

function formatDate(date: string | Date | null | undefined) {
  if (!date) return "—"
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

const EXTENSION_TO_LANGUAGE: Record<string, string> = {
  ts: "typescript",
  tsx: "typescript",
  js: "javascript",
  jsx: "javascript",
  py: "python",
  rb: "ruby",
  go: "go",
  rs: "rust",
  java: "java",
  kt: "kotlin",
  cs: "csharp",
  cpp: "cpp",
  c: "c",
  h: "c",
  hpp: "cpp",
  css: "css",
  scss: "scss",
  html: "html",
  json: "json",
  yaml: "yaml",
  yml: "yaml",
  md: "markdown",
  sql: "sql",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
  dockerfile: "dockerfile",
  xml: "xml",
  toml: "ini",
  prisma: "prisma",
  graphql: "graphql",
  gql: "graphql",
  vue: "xml",
  svelte: "xml",
  swift: "swift",
  php: "php",
  lua: "lua",
  r: "r",
  dart: "dart",
  ex: "elixir",
  exs: "elixir",
  erl: "erlang",
  hs: "haskell",
  scala: "scala",
  clj: "clojure",
}

function getLanguageFromPath(path: string): string | undefined {
  const ext = path.split(".").pop()?.toLowerCase()
  if (!ext) return undefined
  return EXTENSION_TO_LANGUAGE[ext]
}

function HighlightedCode({ code, filePath }: { code: string; filePath: string }) {
  const language = getLanguageFromPath(filePath)
  let highlighted: string
  try {
    if (language) {
      highlighted = hljs.highlight(code, { language }).value
    } else {
      highlighted = hljs.highlightAuto(code).value
    }
  } catch {
    highlighted = code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
  }
  return (
    <code
      dangerouslySetInnerHTML={{ __html: highlighted }}
    />
  )
}

function formatDuration(ms: number | null | undefined) {
  if (!ms) return "—"
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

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

const INGESTION_STATUS_CONFIG = {
  QUEUED: { icon: RiTimeLine, label: "Queued", variant: "outline" as const },
  RUNNING: {
    icon: RiLoader4Line,
    label: "Running",
    variant: "secondary" as const,
  },
  SUCCESS: { icon: RiCheckLine, label: "Success", variant: "default" as const },
  FAILED: {
    icon: RiCloseLine,
    label: "Failed",
    variant: "destructive" as const,
  },
} as const

function RepositoryDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Skeleton className="h-8 w-8" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
      </div>

      {/* Overview card skeleton */}
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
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
        </CardContent>
      </Card>

      {/* Ingestion history skeleton */}
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-56" />
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-none border p-4"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-4 w-24" />
              </div>
              <div className="flex items-center gap-4">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

export default function RepositoryDetailPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const [isLoading, setIsLoading] = useState(true)
  const [isLatestStatusLoading, setIsLatestStatusLoading] = useState(false)
  const [isIngesting, setIsIngesting] = useState(false)
  const [isOverviewLoading, setIsOverviewLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [repository, setRepository] =
    useState<DbRepositoryWithIngestion | null>(null)
  const [latestIngestionStatus, setLatestIngestionStatus] =
    useState<LatestIngestionStatusResponse | null>(null)
  const [ingestResult, setIngestResult] = useState<{
    repositoryId: string
    ingestionId: string
    status: string
  } | null>(null)
  const [overview, setOverview] = useState<RepositoryOverviewResponse | null>(
    null
  )
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<SemanticSearchResult[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const searchResultsRef = useRef<HTMLDivElement>(null)

  const handleSemanticSearch = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const trimmed = searchQuery.trim()
    if (!trimmed) return
    try {
      setIsSearching(true)
      setHasSearched(true)
      const response = await SearchService.semanticSearch(params.id, trimmed)
      setSearchResults(response.results)
      if (response.results.length === 0) {
        toast.info("No results found for your query")
      }
      setTimeout(() => {
        searchResultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 100)
    } catch (error) {
      toast.error(getErrorMessage(error))
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const handleCopyCode = useCallback(async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      toast.success("Code copied to clipboard")
    } catch {
      toast.error("Failed to copy code")
    }
  }, [])

  useEffect(() => {
    let isMounted = true
    async function fetchRepository() {
      try {
        setIsLoading(true)
        setError(null)
        const repo = await RepoService.getRepositoryById(params.id)
        if (isMounted) {
          setRepository(repo)
        }
      } catch (err) {
        const message = getErrorMessage(err)
        if (isMounted) {
          setError(message)
        }
        toast.error(message)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }
    fetchRepository()

    return () => {
      isMounted = false
    }
  }, [params.id])

  const handleFetchLatestStatus = async () => {
    try {
      setIsLatestStatusLoading(true)
      const status = await RepoService.getLatestIngestionStatus(params.id)
      setLatestIngestionStatus(status)
    } catch (error) {
      setError(getErrorMessage(error))
      toast.error(getErrorMessage(error))
    } finally {
      setIsLatestStatusLoading(false)
    }
  }

  const handleIngestRepository = async () => {
    try {
      setIsIngesting(true)
      const result = await RepoService.ingestRepository(params.id)
      setIngestResult(result)
      toast.success("Repository ingestion started successfully")
    } catch (error) {
      setError(getErrorMessage(error))
      toast.error(getErrorMessage(error))
    } finally {
      setIsIngesting(false)
    }
  }

  const fetchOverview = async () => {
    try {
      setIsOverviewLoading(true)
      const overview = await RepoService.getRepositoryOverview(params.id)
      setOverview(overview)
      toast.success("Repository overview fetched successfully")
    } catch (error) {
      setError(getErrorMessage(error))
      toast.error(getErrorMessage(error))
    } finally {
      setIsOverviewLoading(false)
    }
  }

  if (isLoading) {
    return <RepositoryDetailSkeleton />
  }

  if (error || !repository) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex size-12 items-center justify-center border bg-destructive/10">
              <RiErrorWarningLine className="size-6 text-destructive" />
            </div>
            <h3 className="mt-4 text-sm font-semibold">
              Failed to load repository
            </h3>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              {error || "The repository could not be found."}
            </p>
            <div className="mt-4 flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/dashboard/repositories")}
              >
                <RiArrowLeftLine className="size-3.5" />
                Back to Repositories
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

  const statusConfig = STATUS_CONFIG[repository.status]
  const StatusIcon = statusConfig.icon

  return (
    <div className="space-y-6">
      {/* Header */}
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
              <Badge variant={statusConfig.variant}>
                <StatusIcon
                  className={`size-3${repository.status === "INGESTING" ? "animate-spin" : ""}`}
                />
                {statusConfig.label}
              </Badge>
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
              router.push(`/dashboard/repositories/${params.id}/chat`)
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
          <Button
            variant="outline"
            size="sm"
            onClick={handleFetchLatestStatus}
            disabled={isLatestStatusLoading}
          >
            {isLatestStatusLoading ? (
              <RiLoader4Line className="size-3.5 animate-spin" />
            ) : (
              <RiRefreshLine className="size-3.5" />
            )}
            {isLatestStatusLoading ? "Fetching…" : "Fetch Latest Status"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchOverview}
            disabled={isOverviewLoading}
          >
            {isOverviewLoading ? (
              <RiLoader4Line className="size-3.5 animate-spin" />
            ) : (
              <RiSparklingLine className="size-3.5" />
            )}
            {isOverviewLoading ? "Fetching…" : "Fetch Overview"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(repository.url, "_blank", "noreferrer")}
          >
            <RiArrowRightUpLine className="size-3.5" />
            View on GitHub
          </Button>
        </div>
      </div>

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

      {/* Semantic Search Card */}
      <div ref={searchResultsRef}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RiSearchLine className="size-4 text-muted-foreground" />
            Semantic Search
          </CardTitle>
          <CardDescription>
            Search through your codebase using natural language queries
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSemanticSearch} className="flex items-center gap-2">
            <div className="relative flex-1">
              <RiSearchLine className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="e.g. How does authentication work?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
                disabled={isSearching || repository.status !== "READY"}
              />
            </div>
            <Button
              type="submit"
              size="sm"
              disabled={isSearching || !searchQuery.trim() || repository.status !== "READY"}
            >
              {isSearching ? (
                <RiLoader4Line className="size-3.5 animate-spin" />
              ) : (
                <RiSearchLine className="size-3.5" />
              )}
              {isSearching ? "Searching…" : "Search"}
            </Button>
          </form>

          {repository.status !== "READY" && (
            <p className="text-xs text-muted-foreground">
              Repository must be in <Badge variant="default" className="mx-1"><RiCheckLine className="size-3" />Ready</Badge> status to use semantic search.
            </p>
          )}

          {/* Search Loading State */}
          {isSearching && (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="space-y-3 border p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-4 w-4" />
                      <Skeleton className="h-4 w-48" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-5 w-16" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  </div>
                  <Skeleton className="h-3 w-24" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Search Results */}
          {!isSearching && hasSearched && searchResults.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">
                Found {searchResults.length} result{searchResults.length !== 1 ? "s" : ""}
              </p>
              <Accordion className="space-y-2">
                {searchResults.map((result) => {
                  const scorePercent = Math.round(result.score * 100)
                  return (
                    <AccordionItem
                      key={result.chunkId}
                      className="border not-last:border-b transition-colors hover:border-foreground/20"
                    >
                      <AccordionTrigger className="gap-4 overflow-hidden px-4 py-3 hover:no-underline">
                        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
                          <RiFileTextLine className="size-4 shrink-0 text-muted-foreground" />
                          <span className="truncate text-sm font-medium" title={result.path}>
                            {result.path}
                          </span>
                          <span className="shrink-0 text-xs text-muted-foreground">
                            L{result.startLine}–{result.endLine}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <Badge variant="outline">
                            <RiCodeLine className="size-3" />
                            {result.type}
                          </Badge>
                          <div className="flex items-center gap-1.5" title={`Relevance: ${scorePercent}%`}>
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-primary transition-all"
                                style={{ width: `${scorePercent}%` }}
                              />
                            </div>
                            <span className="w-8 text-right text-xs tabular-nums text-muted-foreground">
                              {scorePercent}%
                            </span>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pb-0">
                        <Separator />
                        <div className="relative">
                          <div className="flex items-center justify-between border-b bg-muted/30 px-3 py-1.5">
                            <span className="text-[11px] font-medium text-muted-foreground">
                              {result.path.split("/").pop()}
                            </span>
                            <Button
                              variant="ghost"
                              size="xs"
                              className="h-6 gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                              onClick={() => handleCopyCode(result.content)}
                            >
                              <RiFileCopyLine className="size-3" />
                              Copy
                            </Button>
                          </div>
                          <div className="relative">
                            <div className="absolute left-0 top-0 bottom-0 flex w-10 flex-col border-r bg-muted/30 pt-3 text-right">
                              {result.content.split("\n").map((_, lineIdx) => (
                                <span
                                  key={lineIdx}
                                  className="px-2 text-[10px] leading-[19.5px] text-muted-foreground/60 select-none"
                                >
                                  {result.startLine + lineIdx}
                                </span>
                              ))}
                            </div>
                            <pre className="overflow-x-auto p-3 pl-12 text-xs leading-relaxed">
                              <HighlightedCode code={result.content} filePath={result.path} />
                            </pre>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )
                })}
              </Accordion>
            </div>
          )}

          {/* Empty Results State */}
          {!isSearching && hasSearched && searchResults.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="flex size-10 items-center justify-center border bg-muted/50">
                <RiSearchLine className="size-5 text-muted-foreground" />
              </div>
              <p className="mt-3 text-sm font-medium">No results found</p>
              <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                Try rephrasing your query or using different keywords to find relevant code.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
      </div>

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
                      {(() => {
                        const repoStatusConfig =
                          STATUS_CONFIG[latestIngestionStatus.repositoryStatus]
                        const RepoStatusIcon = repoStatusConfig.icon
                        return (
                          <Badge variant={repoStatusConfig.variant}>
                            <RepoStatusIcon
                              className={`size-3${latestIngestionStatus.repositoryStatus === "INGESTING" ? "animate-spin" : ""}`}
                            />
                            {repoStatusConfig.label}
                          </Badge>
                        )
                      })()}
                    </div>
                  </div>
                  {latestIngestionStatus.ingestion && (
                    <>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Ingestion Status
                        </p>
                        <div className="mt-1">
                          {(() => {
                            const ingStatusConfig =
                              INGESTION_STATUS_CONFIG[
                                latestIngestionStatus.ingestion!.status
                              ]
                            const IngStatusIcon = ingStatusConfig.icon
                            return (
                              <Badge variant={ingStatusConfig.variant}>
                                <IngStatusIcon
                                  className={`size-3${latestIngestionStatus.ingestion!.status === "RUNNING" ? "animate-spin" : ""}`}
                                />
                                {ingStatusConfig.label}
                              </Badge>
                            )
                          })()}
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
                          className={`size-3${ingestion.status === "RUNNING" ? "animate-spin" : ""}`}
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
    </div>
  )
}
