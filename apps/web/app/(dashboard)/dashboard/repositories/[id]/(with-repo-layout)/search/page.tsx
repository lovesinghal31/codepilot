"use client"

import { useCallback, useRef, useState } from "react"
import {
  RiSearchLine,
  RiFileTextLine,
  RiCodeLine,
  RiFileCopyLine,
  RiCheckLine,
  RiLoader4Line,
  RiMarkdownLine,
} from "@remixicon/react"
import {
  Card,
  CardContent,
  CardDescription,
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
import { toast } from "sonner"
import { getErrorMessage } from "@/lib/error-handler"
import { SearchService } from "@/hooks/services/search"
import type { SemanticSearchResult } from "@repo/shared/types/domain/ai/semantic-search"
import { HighlightedCode } from "../../_components/highlighted-code"
import { ChatMarkdown } from "../../chat/_components/chat-markdown"
import "../search-highlight.css"
import { useParams } from "next/navigation"
import { useCurrentRepository } from "@/hooks/use-current-repository"

export default function RepositorySearchPage() {
  const { id: repositoryId } = useParams<{ id: string }>()
  const { data: repository } = useCurrentRepository()

  const [searchQuery, setSearchQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<SemanticSearchResult[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const searchResultsRef = useRef<HTMLDivElement>(null)

  const handleSemanticSearch = async (e?: React.FormEvent) => {
    if (!repositoryId) return
    e?.preventDefault()
    const trimmed = searchQuery.trim()
    if (!trimmed) return
    try {
      setIsSearching(true)
      setHasSearched(true)
      const response = await SearchService.semanticSearch(repositoryId, trimmed)
      setSearchResults(response.results)
      if (response.results.length === 0) {
        toast.info("No results found for your query")
      }
      setTimeout(() => {
        searchResultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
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

  if (!repository || !repositoryId) return null

  return (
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
          <form
            onSubmit={handleSemanticSearch}
            className="flex items-center gap-2"
          >
            <div className="relative flex-1">
              <RiSearchLine className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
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
              disabled={
                isSearching ||
                !searchQuery.trim() ||
                repository.status !== "READY"
              }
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
              Repository must be in{" "}
              <Badge variant="default" className="mx-1">
                <RiCheckLine className="size-3" />
                Ready
              </Badge>{" "}
              status to use semantic search.
            </p>
          )}

          {/* Search Loading State */}
          {isSearching && (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-3 border p-4">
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
                Found {searchResults.length} result
                {searchResults.length !== 1 ? "s" : ""}
              </p>
              <Accordion className="space-y-2">
                {searchResults.map((result) => {
                  const scorePercent = Math.round(result.score * 100)
                  const isMarkdown = result.type === "MARKDOWN_SECTION"
                  return (
                    <AccordionItem
                      key={result.chunkId}
                      className="border transition-colors not-last:border-b hover:border-foreground/20"
                    >
                      <AccordionTrigger className="gap-4 overflow-hidden px-4 py-3 hover:no-underline">
                        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
                          <RiFileTextLine className="size-4 shrink-0 text-muted-foreground" />
                          <span
                            className="truncate text-sm font-medium"
                            title={result.path}
                          >
                            {result.path}
                          </span>
                          <span className="shrink-0 text-xs text-muted-foreground">
                            L{result.startLine}–{result.endLine}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <Badge variant="outline">
                            {isMarkdown ? (
                              <RiMarkdownLine className="size-3" />
                            ) : (
                              <RiCodeLine className="size-3" />
                            )}
                            {result.type}
                          </Badge>
                          <div
                            className="flex items-center gap-1.5"
                            title={`Relevance: ${scorePercent}%`}
                          >
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full bg-primary transition-all"
                                style={{ width: `${scorePercent}%` }}
                              />
                            </div>
                            <span className="w-8 text-right text-xs text-muted-foreground tabular-nums">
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
                          {isMarkdown ? (
                            <div className="p-4">
                              <ChatMarkdown content={result.content} />
                            </div>
                          ) : (
                            <div className="relative">
                              <div className="absolute top-0 bottom-0 left-0 flex w-10 flex-col border-r bg-muted/30 pt-3 text-right">
                                {result.content
                                  .split("\n")
                                  .map((_, lineIdx) => (
                                    <span
                                      key={lineIdx}
                                      className="px-2 text-[10px] leading-[19.5px] text-muted-foreground/60 select-none"
                                    >
                                      {result.startLine + lineIdx}
                                    </span>
                                  ))}
                              </div>
                              <pre className="overflow-x-auto p-3 pl-12 text-xs leading-relaxed">
                                <HighlightedCode
                                  code={result.content}
                                  filePath={result.path}
                                />
                              </pre>
                            </div>
                          )}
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
                Try rephrasing your query or using different keywords to find
                relevant code.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
