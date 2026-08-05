"use client"

import { memo } from "react"
import { motion } from "framer-motion"
import { RiSparklingLine } from "@remixicon/react"
import { Markdown } from "@/app/(dashboard)/dashboard/repositories/[id]/conversations/components/markdown"
import type { Source } from "@repo/shared/types/domain/conversation/conversation.types"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface StreamingMessageProps {
  content: string
  sources: Source[]
  isWaitingForFirstToken: boolean
  /** Renders the source list below the streamed content. */
  renderSources?: (sources: Source[]) => React.ReactNode
}

// ---------------------------------------------------------------------------
// Typing indicator (matches chat TypingIndicator)
/**
 * Renders an animated indicator while waiting for a response.
 *
 * @returns An accessible group of animated dots
 */

function TypingDots() {
  return (
    <div
      className="flex items-center gap-1 py-1"
      aria-label="Waiting for response"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-1.5 rounded-full bg-muted-foreground"
          animate={{
            opacity: [0.4, 1, 0.4],
            y: [0, -6, 0],
          }}
          transition={{
            duration: 1.4,
            ease: "easeInOut",
            repeat: Infinity,
            delay: i * 0.2,
          }}
        />
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const StreamingMessage = memo(function StreamingMessage({
  content,
  sources,
  isWaitingForFirstToken,
  renderSources,
}: StreamingMessageProps) {
  const hasContent = content.length > 0
  const hasSources = sources.length > 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex items-start gap-3"
    >
      {/* Avatar — matches ConversationMessageItem assistant */}
      <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-border text-foreground">
        <RiSparklingLine className="size-4" />
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {isWaitingForFirstToken && <TypingDots />}

        {hasContent && (
          <div className="text-sm leading-[1.7] text-foreground">
            <Markdown content={content} isStreaming />
          </div>
        )}

        {hasSources && renderSources?.(sources)}
      </div>
    </motion.div>
  )
})
