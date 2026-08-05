"use client"

import { useEffect, useMemo, useState, memo } from "react"
import { useParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { motion, AnimatePresence } from "framer-motion"
import type { Variants } from "framer-motion"
import {
  RiChat1Line,
  RiTimeLine,
  RiErrorWarningLine,
  RiRefreshLine,
  RiArchiveLine,
  RiLoader4Line,
  RiSparklingLine,
  RiFileTextLine,
  RiArrowDownSLine,
  RiArrowDownLine,
  RiExternalLinkLine,
  RiArrowUpLine,
  RiChatSmile2Line,
  RiPencilLine,
  RiDeleteBinLine,
} from "@remixicon/react"
import {
  useConversationById,
  useConversationMessages,
} from "@/hooks/use-conversations"
import { useCurrentRepository } from "@/hooks/use-current-repository"
import { getErrorMessage } from "@/lib/error-handler"
import { formatDate } from "../../_lib/utils"
import { Markdown } from "../components/markdown"
import {
  buildSourceUrl,
  getFileName,
  formatLineRange,
} from "../lib/markdown"
import { Button } from "@repo/ui/components/button"
import { Skeleton } from "@repo/ui/components/skeleton"
import { Badge } from "@repo/ui/components/badge"
import { RenameConversationDialog } from "@/components/forms/rename-conversation-dialog"
import { DeleteConversationDialog } from "@/components/forms/delete-conversation-dialog"
import { useConversationStream } from "@/hooks/use-conversation-stream"
import type { OptimisticUserMessage } from "@/hooks/use-conversation-stream"
import { useAutoScroll } from "@/hooks/use-auto-scroll"
import { StreamingMessage } from "@/components/conversation/streaming-message"
import { ConversationComposer } from "@/components/conversation/conversation-composer"
import type { ConversationParamsDto } from "@repo/shared/schemas/dto/conversation.dto"
import type { ConversationMessageParamsDto } from "@repo/shared/schemas/dto/conversation-message.dto"
import type {
  Conversation,
  ConversationMessage,
  Source,
} from "@repo/shared/types/domain/conversation/conversation.types"
import styles from "../conversations.module.css"

// ---------------------------------------------------------------------------
// Status presentation helpers
// ---------------------------------------------------------------------------

const CONVERSATION_STATUS_CONFIG: Record<
  string,
  {
    label: string
    variant: "default" | "secondary" | "outline" | "destructive"
    icon: typeof RiChat1Line
  }
> = {
  ACTIVE: {
    label: "Active",
    variant: "default",
    icon: RiChat1Line,
  },
  ARCHIVED: {
    label: "Archived",
    variant: "outline",
    icon: RiArchiveLine,
  },
}

/**
 * Resolves the display configuration for a conversation status.
 *
 * @param status - The conversation status to configure
 * @returns The configured label, visual variant, and icon for the status
 */
function getStatusConfig(status: string) {
  return (
    CONVERSATION_STATUS_CONFIG[status] ?? {
      label: status,
      variant: "outline" as const,
      icon: RiChat1Line,
    }
  )
}

// ---------------------------------------------------------------------------
// Relative time helper
/**
 * Formats a date as relative elapsed time, or as a calendar date when it is at least one week old.
 *
 * @param date - The date to format.
 * @returns A relative time label, calendar date, or em dash when the date is missing or invalid.
 */

function formatRelativeTime(date: string | Date | null | undefined): string {
  if (!date) return "—"

  const now = Date.now()
  const then = new Date(date).getTime()
  const diffMs = now - then

  if (Number.isNaN(diffMs)) return "—"

  const seconds = Math.floor(diffMs / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return "Just now"
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`

  return formatDate(date)
}

// ---------------------------------------------------------------------------
// Animation variants
// ---------------------------------------------------------------------------

const fadeVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: "easeOut",
    },
  },
}

const messageVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 4,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: "easeOut",
    },
  },
}

const listVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.03,
    },
  },
}

// ---------------------------------------------------------------------------
// ConversationHeader
/**
 * Displays conversation metadata and controls for renaming or deleting the conversation.
 *
 * @param conversation - The conversation whose details and actions are displayed
 */

function ConversationHeader({ conversation }: { conversation: Conversation }) {
  const router = useRouter()
  const [renameOpen, setRenameOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const statusConfig = getStatusConfig(conversation.status)
  const StatusIcon = statusConfig.icon
  const activityDate = conversation.lastMessageAt ?? conversation.updatedAt

  return (
    <>
      <motion.div
        variants={fadeVariants}
        initial="hidden"
        animate="visible"
        className="shrink-0 border-b border-border bg-background/80 backdrop-blur-sm"
      >
        <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1
                  className="truncate text-base font-semibold text-foreground sm:text-lg"
                  title={conversation.title ?? "Untitled conversation"}
                >
                  {conversation.title ?? "Untitled conversation"}
                </h1>
                <Badge
                  className="shrink-0"
                  variant={statusConfig.variant}
                  title={statusConfig.label}
                >
                  <StatusIcon className="size-3" />
                  {statusConfig.label}
                </Badge>
              </div>
              {conversation.summary && (
                <p
                  className="mt-1 line-clamp-2 text-xs text-muted-foreground sm:text-sm"
                  title={conversation.summary}
                >
                  {conversation.summary}
                </p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setRenameOpen(true)}
                aria-label="Rename conversation"
                title="Rename conversation"
              >
                <RiPencilLine className="size-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setDeleteOpen(true)}
                aria-label="Delete conversation"
                title="Delete conversation"
                className="text-muted-foreground hover:text-destructive"
              >
                <RiDeleteBinLine className="size-3.5" />
              </Button>
              <div
                className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex"
                title={formatDate(activityDate)}
              >
                <RiTimeLine className="size-3.5" />
                <span>{formatRelativeTime(activityDate)}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
      <RenameConversationDialog
        repositoryId={conversation.repositoryId}
        conversationId={conversation.id}
        currentTitle={conversation.title ?? ""}
        open={renameOpen}
        onOpenChange={setRenameOpen}
      />
      <DeleteConversationDialog
        repositoryId={conversation.repositoryId}
        conversationId={conversation.id}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onSuccess={() => {
          toast.success("Conversation deleted successfully.")
          router.push(
            `/dashboard/repositories/${conversation.repositoryId}/conversations`
          )
        }}
      />
    </>
  )
}

// ---------------------------------------------------------------------------
// ConversationHeaderSkeleton
/**
 * Renders a loading placeholder for the conversation header.
 */

function ConversationHeaderSkeleton() {
  return (
    <div className="shrink-0 border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-48 max-w-full sm:h-6" />
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="h-3.5 w-72 max-w-full" />
          </div>
          <Skeleton className="hidden h-3.5 w-20 sm:block" />
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// ConversationPageError
/**
 * Displays an error state when conversation data cannot be loaded.
 *
 * @param error - The error used to display a user-facing message
 * @param onRetry - Callback invoked when the user requests another load attempt
 */

function ConversationPageError({
  error,
  onRetry,
}: {
  error: Error
  onRetry: () => void
}) {
  return (
    <div className={styles.conversationsLayout}>
      <motion.div
        variants={fadeVariants}
        initial="hidden"
        animate="visible"
        className={styles.errorContainer}
      >
        <div className="flex size-12 items-center justify-center rounded-xl border bg-destructive/10">
          <RiErrorWarningLine className="size-6 text-destructive" />
        </div>
        <h2 className="text-sm font-semibold text-foreground">
          Unable to load conversation
        </h2>
        <p className="max-w-sm text-xs text-muted-foreground">
          {getErrorMessage(error)}
        </p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RiRefreshLine className="size-3.5" />
          Try again
        </Button>
      </motion.div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// ConversationMessagesError
/**
 * Displays an error state when conversation messages cannot be loaded and provides a retry action.
 *
 * @param error - The message-loading error to display
 * @param onRetry - The callback invoked when the user requests another attempt
 */

function ConversationMessagesError({
  error,
  onRetry,
}: {
  error: Error
  onRetry: () => void
}) {
  return (
    <motion.div
      variants={fadeVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center"
    >
      <div className="flex size-10 items-center justify-center rounded-lg border bg-destructive/10">
        <RiErrorWarningLine className="size-5 text-destructive" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-foreground">
        Unable to load messages
      </h3>
      <p className="mt-1 max-w-sm text-xs text-muted-foreground">
        {getErrorMessage(error)}
      </p>
      <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
        <RiRefreshLine className="size-3.5" />
        Try again
      </Button>
    </motion.div>
  )
}

// ---------------------------------------------------------------------------
// ConversationMessagesSkeleton
/**
 * Renders loading placeholders for conversation messages.
 */

function ConversationMessagesSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6">
      {/* Simulated user message */}
      <div className="flex justify-end">
        <Skeleton className="h-12 w-64 max-w-[80%] rounded-2xl" />
      </div>
      {/* Simulated assistant message */}
      <div className="flex items-start gap-3">
        <Skeleton className="size-7 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
      </div>
      {/* Simulated user message */}
      <div className="flex justify-end">
        <Skeleton className="h-10 w-48 max-w-[80%] rounded-2xl" />
      </div>
      {/* Simulated assistant message */}
      <div className="flex items-start gap-3">
        <Skeleton className="size-7 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// ConversationEmptyState
/**
 * Prompts the user to start a conversation when no messages are available.
 */

function ConversationEmptyState() {
  return (
    <motion.div
      variants={fadeVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center"
    >
      <div className="flex size-12 items-center justify-center rounded-full border bg-muted/50">
        <RiChatSmile2Line className="size-6 text-muted-foreground" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-foreground">
        Start the conversation
      </h3>
      <p className="mt-1 max-w-sm text-xs text-muted-foreground">
        Ask a question about this repository using the input below.
      </p>
    </motion.div>
  )
}

// ---------------------------------------------------------------------------
// MessageSourceList (adapted from chat SourceList for conversation sources)
// ---------------------------------------------------------------------------

const MessageSourceList = memo(function MessageSourceList({
  sources,
  repositoryUrl,
}: {
  sources: Source[]
  repositoryUrl: string
}) {
  const [isExpanded, setIsExpanded] = useState(false)

  if (sources.length === 0) return null

  return (
    <div className="mt-1">
      <button
        type="button"
        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-transparent px-2.5 py-1 text-xs text-muted-foreground transition-colors duration-150 hover:border-muted-foreground hover:bg-muted hover:text-foreground"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-label={`${sources.length} source${sources.length !== 1 ? "s" : ""}`}
      >
        <RiFileTextLine className="size-3.5" />
        <span>
          {sources.length} source{sources.length !== 1 ? "s" : ""}
        </span>
        <motion.span
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="inline-flex"
        >
          <RiArrowDownSLine className="size-4" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              transition: {
                height: { duration: 0.25, ease: "easeInOut" },
                opacity: { duration: 0.2, delay: 0.1 },
              },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: {
                height: { duration: 0.25, ease: "easeInOut" },
                opacity: { duration: 0.15 },
              },
            }}
            className="mt-2 overflow-hidden rounded-md border border-border"
          >
            {sources.map((source, index) => {
              const url = buildSourceUrl(
                repositoryUrl,
                source.path,
                source.startLine,
                source.endLine
              )
              const fileName = getFileName(source.path)
              const lineRange =
                source.startLine && source.endLine
                  ? formatLineRange(source.startLine, source.endLine)
                  : null

              return (
                <a
                  key={`${source.path}-${index}`}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/source flex items-center justify-between border-b border-border px-3 py-2 text-foreground no-underline transition-colors duration-150 last:border-b-0 hover:bg-muted"
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <RiFileTextLine className="size-3.5 shrink-0 text-muted-foreground" />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-[0.8125rem] font-medium text-foreground">
                        {fileName}
                        {source.symbolName && (
                          <span className="font-normal text-muted-foreground">
                            {" "}
                            · {source.symbolName}
                          </span>
                        )}
                      </span>
                      <span className="truncate text-[0.6875rem] text-muted-foreground">
                        {source.path}
                        {lineRange && (
                          <span className="text-primary">:{lineRange}</span>
                        )}
                      </span>
                    </div>
                  </div>
                  <RiExternalLinkLine className="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/source:opacity-100" />
                </a>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
})

// ---------------------------------------------------------------------------
// ConversationMessageItem
// ---------------------------------------------------------------------------

const ConversationMessageItem = memo(function ConversationMessageItem({
  message,
  repositoryUrl,
}: {
  message: ConversationMessage
  repositoryUrl: string
}) {
  const isUser = message.role === "USER"
  const isAssistant = message.role === "ASSISTANT"
  const hasSources =
    isAssistant && message.sources != null && message.sources.length > 0

  if (isUser) {
    return (
      <motion.div variants={messageVariants} className="flex justify-end">
        <div className="max-w-[80%] rounded-[1.25rem_1.25rem_0.25rem_1.25rem] bg-muted px-4 py-3 sm:max-w-[70%]">
          <p className="m-0 text-sm leading-relaxed break-words whitespace-pre-wrap text-foreground">
            {message.content}
          </p>
          <p
            className="mt-1.5 text-[0.6875rem] text-muted-foreground/70"
            title={formatDate(message.createdAt)}
          >
            {formatRelativeTime(message.createdAt)}
          </p>
        </div>
      </motion.div>
    )
  }

  if (isAssistant) {
    return (
      <motion.div variants={messageVariants} className="flex items-start gap-3">
        <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-border text-foreground">
          <RiSparklingLine className="size-4" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          {message.content && (
            <div className="text-sm leading-[1.7] text-foreground">
              <Markdown content={message.content} />
            </div>
          )}
          {hasSources && (
            <MessageSourceList
              sources={message.sources!}
              repositoryUrl={repositoryUrl}
            />
          )}
          <p
            className="text-[0.6875rem] text-muted-foreground/70"
            title={formatDate(message.createdAt)}
          >
            {formatRelativeTime(message.createdAt)}
          </p>
        </div>
      </motion.div>
    )
  }

  // System messages: render as a subtle centered note
  return (
    <motion.div variants={messageVariants} className="flex justify-center">
      <div className="rounded-md bg-muted/50 px-3 py-2 text-center">
        <p className="text-xs text-muted-foreground">{message.content}</p>
      </div>
    </motion.div>
  )
})

// ---------------------------------------------------------------------------
// LoadMoreMessagesButton
/**
 * Provides controls for loading older conversation messages and retrying failed pagination requests.
 *
 * @param hasNextPage - Whether older messages are available.
 * @param isFetchingNextPage - Whether older messages are currently loading.
 * @param isFetchNextPageError - Whether loading older messages failed.
 * @param onLoadMore - Called to load the next page of older messages.
 * @param onRetryNextPage - Called to retry a failed pagination request.
 * @returns The pagination controls, or `null` when no controls are needed.
 */

function LoadMoreMessagesButton({
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  onLoadMore,
  onRetryNextPage,
}: {
  hasNextPage: boolean
  isFetchingNextPage: boolean
  isFetchNextPageError: boolean
  onLoadMore: () => void
  onRetryNextPage: () => void
}) {
  if (!hasNextPage && !isFetchNextPageError) return null

  if (isFetchNextPageError && !isFetchingNextPage) {
    return (
      <div className="flex flex-col items-center gap-2 py-3">
        <p className="text-xs text-muted-foreground">
          Failed to load older messages
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={onRetryNextPage}
          aria-label="Retry loading older messages"
        >
          <RiRefreshLine className="size-3.5" />
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="flex justify-center py-3">
      <Button
        variant="ghost"
        size="sm"
        disabled={isFetchingNextPage}
        onClick={onLoadMore}
        aria-label={
          isFetchingNextPage ? "Loading older messages" : "Load older messages"
        }
      >
        {isFetchingNextPage ? (
          <>
            <RiLoader4Line className="size-3.5 animate-spin" />
            Loading…
          </>
        ) : (
          <>
            <RiArrowUpLine className="size-3.5" />
            Load older messages
          </>
        )}
      </Button>
    </div>
  )
}

// ---------------------------------------------------------------------------
// ConversationMessages
// ---------------------------------------------------------------------------

interface ConversationMessagesProps {
  conversationParams: ConversationMessageParamsDto
  repositoryUrl: string
  // Streaming state
  isStreaming: boolean
  isWaitingForFirstToken: boolean
  streamContent: string
  streamSources: Source[]
  optimisticUserMessage: OptimisticUserMessage | null
  // Auto-scroll
  containerRef: React.RefObject<HTMLDivElement | null>
  showScrollButton: boolean
  scrollToBottom: (smooth?: boolean) => void
  autoScroll: () => void
}

/**
 * Displays paginated conversation messages with loading, error, empty, optimistic, and streaming states.
 *
 * @param conversationParams - Parameters identifying the conversation whose messages should be loaded
 * @param repositoryUrl - Base URL used to link message source references
 * @param isStreaming - Whether an assistant response is currently streaming
 * @param isWaitingForFirstToken - Whether the assistant is waiting for the first streamed token
 * @param streamContent - Current streamed assistant message content
 * @param streamSources - Source references associated with the streamed response
 * @param optimisticUserMessage - User message displayed before it is persisted
 * @param containerRef - Reference to the scrollable message container
 * @param showScrollButton - Whether to display the control for returning to the latest messages
 * @param scrollToBottom - Scrolls the message container to the latest messages
 * @param autoScroll - Scrolls automatically as new conversation content appears
 */
function ConversationMessages({
  conversationParams,
  repositoryUrl,
  isStreaming,
  isWaitingForFirstToken,
  streamContent,
  streamSources,
  optimisticUserMessage,
  containerRef,
  showScrollButton,
  scrollToBottom,
  autoScroll,
}: ConversationMessagesProps) {
  const {
    data,
    error,
    isPending,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useConversationMessages(conversationParams)

  // Check for next-page error via the TanStack Query error when pages already exist
  const isFetchNextPageError = isError && data != null && data.pages.length > 0

  // Flatten pages, deduplicate by message id, and reverse to show oldest at top, newest at bottom
  const messages = useMemo(() => {
    const allItems = data?.pages.flatMap((page) => page.items) ?? []
    const seen = new Set<string>()
    return allItems
      .filter((m) => {
        if (seen.has(m.id)) return false
        seen.add(m.id)
        return true
      })
      .reverse()
  }, [data?.pages])

  // Auto-scroll when streaming content changes
  useEffect(() => {
    if (isStreaming || isWaitingForFirstToken) {
      autoScroll()
    }
  }, [streamContent, isStreaming, isWaitingForFirstToken, autoScroll])

  // Auto-scroll when optimistic user message appears
  useEffect(() => {
    if (optimisticUserMessage) {
      autoScroll()
    }
  }, [optimisticUserMessage, autoScroll])

  if (isPending) {
    return <ConversationMessagesSkeleton />
  }

  // Initial error (no data loaded yet)
  if (isError && !isFetchNextPageError) {
    return (
      <ConversationMessagesError error={error} onRetry={() => void refetch()} />
    )
  }

  const hasNoMessages = messages.length === 0 && !optimisticUserMessage

  if (hasNoMessages && !isStreaming) {
    return <ConversationEmptyState />
  }

  return (
    <div
      ref={containerRef}
      className="relative flex-1 overflow-y-auto"
      style={{ scrollbarWidth: "none" }}
    >
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        {/* Load older messages control at top */}
        <LoadMoreMessagesButton
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          isFetchNextPageError={isFetchNextPageError}
          onLoadMore={() => void fetchNextPage()}
          onRetryNextPage={() => void fetchNextPage()}
        />

        <motion.div
          className="flex flex-col gap-6"
          variants={listVariants}
          initial="hidden"
          animate="visible"
        >
          {messages.map((message) => (
            <ConversationMessageItem
              key={message.id}
              message={message}
              repositoryUrl={repositoryUrl}
            />
          ))}

          {/* Optimistic user message */}
          {optimisticUserMessage && (
            <motion.div
              key={optimisticUserMessage.id}
              variants={messageVariants}
              initial="hidden"
              animate="visible"
              className="flex justify-end"
            >
              <div className="max-w-[80%] rounded-[1.25rem_1.25rem_0.25rem_1.25rem] bg-muted px-4 py-3 sm:max-w-[70%]">
                <p className="m-0 text-sm leading-relaxed break-words whitespace-pre-wrap text-foreground">
                  {optimisticUserMessage.content}
                </p>
                <p className="mt-1.5 text-[0.6875rem] text-muted-foreground/70">
                  Just now
                </p>
              </div>
            </motion.div>
          )}

          {/* Streaming assistant message */}
          {(isStreaming || isWaitingForFirstToken) && (
            <StreamingMessage
              content={streamContent}
              sources={streamSources}
              isWaitingForFirstToken={isWaitingForFirstToken}
              renderSources={(sources) => (
                <MessageSourceList
                  sources={sources}
                  repositoryUrl={repositoryUrl}
                />
              )}
            />
          )}
        </motion.div>
      </div>

      {/* Scroll to bottom button */}
      <AnimatePresence>
        {showScrollButton && (
          <motion.button
            type="button"
            className="absolute bottom-4 left-1/2 z-10 flex size-8 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-md transition-colors duration-150 hover:border-muted-foreground hover:text-foreground"
            onClick={() => scrollToBottom()}
            initial={{ opacity: 0, scale: 0.8, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 8 }}
            transition={{ duration: 0.15 }}
            title="Scroll to bottom"
            aria-label="Scroll to bottom"
          >
            <RiArrowDownLine className="size-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Page Component
/**
 * Displays a repository conversation with its metadata, messages, streaming responses, and composer.
 *
 * @returns The rendered conversation page.
 */

export default function ConversationPage() {
  const { id, conversationId } = useParams<{
    id: string
    conversationId: string
  }>()
  const { data: repository } = useCurrentRepository()

  const conversationParams: ConversationParamsDto = {
    repositoryId: id,
    conversationId,
  }

  const messageParams: ConversationMessageParamsDto = {
    repositoryId: id,
    conversationId,
  }

  const {
    data: conversation,
    error: conversationError,
    isPending: isConversationPending,
    isError: isConversationError,
    refetch: refetchConversation,
  } = useConversationById(conversationParams)

  // Streaming hook
  const stream = useConversationStream({
    repositoryId: id,
    conversationId,
  })

  // Auto-scroll hook
  const {
    containerRef,
    showScrollButton,
    scrollToBottom,
    autoScroll,
  } = useAutoScroll()

  // Derive repository URL for source links — fallback to empty string
  const repositoryUrl = repository?.url ?? ""

  // Full page error if conversation metadata fails
  if (isConversationError) {
    return (
      <ConversationPageError
        error={conversationError}
        onRetry={() => void refetchConversation()}
      />
    )
  }

  return (
    <div className={styles.conversationsLayout}>
      {/* Conversation header: skeleton or actual */}
      {isConversationPending ? (
        <ConversationHeaderSkeleton />
      ) : (
        <ConversationHeader conversation={conversation} />
      )}

      {/* Messages section with streaming */}
      <ConversationMessages
        conversationParams={messageParams}
        repositoryUrl={repositoryUrl}
        isStreaming={stream.isStreaming}
        isWaitingForFirstToken={stream.isWaitingForFirstToken}
        streamContent={stream.streamContent}
        streamSources={stream.sources}
        optimisticUserMessage={stream.optimisticUserMessage}
        containerRef={containerRef}
        showScrollButton={showScrollButton}
        scrollToBottom={scrollToBottom}
        autoScroll={autoScroll}
      />

      {/* Composer */}
      <ConversationComposer
        onSend={stream.sendMessage}
        onStop={stream.stop}
        isStreaming={stream.isStreaming}
      />
    </div>
  )
}
