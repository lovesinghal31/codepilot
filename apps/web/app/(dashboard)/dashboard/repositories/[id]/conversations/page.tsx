"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { toast } from "sonner"
import { motion, AnimatePresence } from "framer-motion"
import type { Variants } from "framer-motion"
import {
  RiChat1Line,
  RiTimeLine,
  RiArrowRightLine,
  RiErrorWarningLine,
  RiRefreshLine,
  RiArchiveLine,
  RiLoader4Line,
  RiDeleteBinLine,
} from "@remixicon/react"
import { useConversations } from "@/hooks/use-conversations"
import { getErrorMessage } from "@/lib/error-handler"
import { formatDate } from "../_lib/utils"
import { Button } from "@repo/ui/components/button"
import { Skeleton } from "@repo/ui/components/skeleton"
import { Badge } from "@repo/ui/components/badge"
import { CreateConversationDialog } from "@/components/forms/create-conversation-dialog"
import { DeleteConversationDialog } from "@/components/forms/delete-conversation-dialog"
import type { Conversation } from "@repo/shared/types/domain/conversation/conversation.types"
import styles from "./conversations.module.css"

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
 * Provides display metadata for a conversation status.
 *
 * @param status - The conversation status to configure
 * @returns The configured label, badge variant, and icon for the status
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
 * Formats a date as a relative activity time or a calendar date.
 *
 * @param date - The date to format.
 * @returns A relative time label, a formatted calendar date for dates at least seven days old, or `—` when the date is missing or invalid.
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

const listVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
    },
  },
}

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 6,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: "easeOut",
    },
  },
  exit: {
    opacity: 0,
    x: -16,
    height: 0,
    transition: {
      opacity: { duration: 0.15, ease: "easeIn" },
      x: { duration: 0.2, ease: "easeIn" },
      height: { duration: 0.25, ease: "easeInOut", delay: 0.05 },
    },
  },
}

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

// ---------------------------------------------------------------------------
// Presentational components
/**
 * Renders loading placeholders for the conversations header and list.
 *
 * @returns The conversations loading skeleton
 */

function ConversationsSkeleton() {
  return (
    <div className={styles.conversationsLayout}>
      {/* Header skeleton */}
      <div className="border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Skeleton className="size-4" />
            <Skeleton className="h-5 w-32" />
          </div>
          <Skeleton className="mt-1.5 h-3.5 w-24" />
        </div>
      </div>
      {/* Row skeletons */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 border-b border-border py-3"
            >
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-48 max-w-full" />
                  <Skeleton className="h-5 w-14" />
                </div>
                <Skeleton className="h-3.5 w-72 max-w-full" />
              </div>
              <Skeleton className="hidden h-3.5 w-16 sm:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * Displays an error state when conversations cannot be loaded and provides a retry action.
 *
 * @param error - The error to display
 * @param onRetry - The action invoked when the user requests another load attempt
 */
function ConversationsError({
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
        <h3 className="text-sm font-semibold text-foreground">
          Unable to load conversations
        </h3>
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

/**
 * Displays an empty state for a repository with an option to create a conversation.
 *
 * @param repositoryId - The repository identifier used to create the conversation
 */
function ConversationsEmpty({ repositoryId }: { repositoryId: string }) {
  return (
    <div className={styles.conversationsLayout}>
      <motion.div
        variants={fadeVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-1 flex-col items-center justify-center px-4 text-center"
      >
        <div className="flex size-14 items-center justify-center rounded-full border bg-muted/50">
          <RiChat1Line className="size-6 text-muted-foreground" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-foreground">
          No conversations yet
        </h3>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          Conversations will appear here once they are started for this
          repository.
        </p>
        <div className="mt-4">
          <CreateConversationDialog repositoryId={repositoryId} />
        </div>
      </motion.div>
    </div>
  )
}

/**
 * Renders a conversation row with its status, summary, activity time, navigation link, and delete action.
 *
 * @param conversation - The conversation to display.
 * @param repositoryId - The repository containing the conversation.
 */
function ConversationRow({
  conversation,
  repositoryId,
}: {
  conversation: Conversation
  repositoryId: string
}) {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const statusConfig = getStatusConfig(conversation.status)
  const StatusIcon = statusConfig.icon
  const activityDate = conversation.lastMessageAt ?? conversation.updatedAt

  return (
    <>
      <Link
      href={`/dashboard/repositories/${repositoryId}/conversations/${conversation.id}`}
      className="group"
      aria-label={`${conversation.title ?? "Untitled conversation"} — ${statusConfig.label}`}
    >
      <div className="flex items-center gap-4 border-b border-border px-4 py-3 transition-all duration-200 hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group-focus-visible:bg-accent/50 group-focus-visible:ring-2 group-focus-visible:ring-ring sm:px-6">
        <div className="min-w-0 flex-1">
          {/* Title row */}
          <div className="flex items-center gap-2">
            <span
              className="truncate text-sm font-medium text-foreground group-hover:text-foreground"
              title={conversation.title ?? "Untitled conversation"}
            >
              {conversation.title ?? "Untitled conversation"}
            </span>
            <Badge
              className="shrink-0"
              variant={statusConfig.variant}
              title={statusConfig.label}
            >
              <StatusIcon className="size-3" />
              {statusConfig.label}
            </Badge>
          </div>

          {/* Summary */}
          {conversation.summary && (
            <p
              className="mt-0.5 truncate text-xs text-muted-foreground"
              title={conversation.summary}
            >
              {conversation.summary}
            </p>
          )}
        </div>

        {/* Activity time */}
        <div
          className="hidden shrink-0 items-center gap-1 text-xs text-muted-foreground sm:flex"
          title={formatDate(activityDate)}
        >
          <RiTimeLine className="size-3.5" />
          <span>{formatRelativeTime(activityDate)}</span>
        </div>

        {/* Actions & Indicator */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setDeleteOpen(true)
            }}
            aria-label="Delete conversation"
            title="Delete conversation"
            className="text-muted-foreground opacity-0 transition-opacity duration-200 hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100"
          >
            <RiDeleteBinLine className="size-3.5" />
          </Button>
          <RiArrowRightLine className="size-3.5 text-muted-foreground/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-muted-foreground" />
        </div>
      </div>
    </Link>
      <DeleteConversationDialog
        repositoryId={repositoryId}
        conversationId={conversation.id}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onSuccess={() => {
          toast.success("Conversation deleted successfully.")
        }}
      />
    </>
  )
}

function LoadMoreButton({
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: {
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
}) {
  if (!hasNextPage) return null

  return (
    <div className="flex justify-center border-t border-border px-4 py-3">
      <Button
        variant="ghost"
        size="sm"
        disabled={isFetchingNextPage}
        onClick={onLoadMore}
        aria-label={isFetchingNextPage ? "Loading more conversations" : "Load more conversations"}
      >
        {isFetchingNextPage ? (
          <>
            <RiLoader4Line className="size-3.5 animate-spin" />
            Loading…
          </>
        ) : (
          "Load more"
        )}
      </Button>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Page component
/**
 * Renders the repository conversations dashboard with loading, error, empty, and populated states.
 */

export default function ConversationsPage() {
  const { id } = useParams<{ id: string }>()

  const {
    data,
    error,
    isPending,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useConversations({ repositoryId: id })

  // Flatten pages and deduplicate by conversation id
  const conversations = useMemo(() => {
    const allItems = data?.pages.flatMap((page) => page.items) ?? []
    const seen = new Set<string>()
    return allItems.filter((c) => {
      if (seen.has(c.id)) return false
      seen.add(c.id)
      return true
    })
  }, [data?.pages])

  if (isPending) {
    return <ConversationsSkeleton />
  }

  if (isError) {
    return (
      <ConversationsError
        error={error}
        onRetry={() => void refetch()}
      />
    )
  }

  if (conversations.length === 0) {
    return <ConversationsEmpty repositoryId={id} />
  }

  return (
    <div className={styles.conversationsLayout}>
      {/* Header */}
      <motion.div
        variants={fadeVariants}
        initial="hidden"
        animate="visible"
        className="border-b border-border bg-background/80 backdrop-blur-sm"
      >
        <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="flex items-center gap-2 text-base font-semibold text-foreground sm:text-lg">
                <RiChat1Line className="size-4 text-muted-foreground" />
                Conversations
              </h1>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {conversations.length} conversation{conversations.length !== 1 ? "s" : ""}
              </p>
            </div>
            <CreateConversationDialog repositoryId={id} />
          </div>
        </div>
      </motion.div>

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
        <div className="mx-auto max-w-3xl">
          <motion.div
            variants={listVariants}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence initial={false}>
              {conversations.map((conversation) => (
                <motion.div
                  key={conversation.id}
                  variants={itemVariants}
                  exit="exit"
                  layout
                  className="overflow-hidden"
                >
                  <ConversationRow
                    conversation={conversation}
                    repositoryId={id}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          <LoadMoreButton
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            onLoadMore={() => void fetchNextPage()}
          />
        </div>
      </div>
    </div>
  )
}
