"use client"

import { memo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  RiFileCopyLine,
  RiCheckLine,
  RiSparklingLine,
} from "@remixicon/react"
import type { RepositoryChatResponse } from "@repo/shared/types/domain/ai/rag.types"
import { useCopy } from "../hooks/use-copy"
import { messageVariants, copyButtonVariants } from "./animations"
import { Markdown } from "./markdown"
import { SourceList } from "./source-list"
import { TypingIndicator } from "./typing-indicator"
import styles from "../chat.module.css"

interface AssistantMessageProps {
  content: string
  response?: RepositoryChatResponse
  isWaitingForFirstToken: boolean
  isStreaming: boolean
  repositoryUrl: string
}

export const AssistantMessage = memo(function AssistantMessage({
  content,
  response,
  isWaitingForFirstToken,
  isStreaming,
  repositoryUrl,
}: AssistantMessageProps) {
  const { copy, isCopied } = useCopy()

  const hasContent = content.length > 0
  const hasSources =
    response?.sources != null && response.sources.length > 0

  return (
    <motion.div
      className={styles.assistantMessage}
      variants={messageVariants}
      initial="hidden"
      animate="visible"
    >
      <div className={styles.assistantAvatar}>
        <RiSparklingLine className="size-4" />
      </div>
      <div className={styles.assistantContent}>
        {isWaitingForFirstToken && <TypingIndicator />}

        {hasContent && (
          <div className={styles.assistantBody}>
            <Markdown content={content} isStreaming={isStreaming} />
          </div>
        )}

        {hasSources && !isStreaming && (
          <SourceList
            sources={response.sources}
            repositoryUrl={repositoryUrl}
          />
        )}

        {hasContent && !isStreaming && (
          <div className={styles.assistantActions}>
            <motion.button
              type="button"
              className={styles.copyMessageButton}
              onClick={() => copy(content)}
              title="Copy message"
              variants={copyButtonVariants}
              animate={isCopied ? "copied" : "idle"}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isCopied ? (
                  <motion.span
                    key="check"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.15 }}
                    className="inline-flex items-center gap-1"
                  >
                    <RiCheckLine className="size-3.5 text-emerald-500" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.15 }}
                    className="inline-flex items-center gap-1"
                  >
                    <RiFileCopyLine className="size-3.5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        )}
      </div>
    </motion.div>
  )
})
