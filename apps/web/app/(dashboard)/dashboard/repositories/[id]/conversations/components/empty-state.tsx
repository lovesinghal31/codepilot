"use client"

import { motion } from "framer-motion"
import { RiSparklingLine } from "@remixicon/react"
import { messageVariants } from "./animations"
import styles from "../chat.module.css"

const SUGGESTED_PROMPTS = [
  "What does this repository do?",
  "Explain the project architecture",
  "What are the main dependencies?",
  "How is authentication implemented?",
]

interface EmptyStateProps {
  repositoryName: string
  onSendPrompt: (prompt: string) => void
}

/**
 * Displays the initial conversation state for a repository with suggested prompts.
 *
 * @param repositoryName - The name of the repository to display
 * @param onSendPrompt - Callback invoked when a suggested prompt is selected
 */
export function EmptyState({
  repositoryName,
  onSendPrompt,
}: EmptyStateProps) {
  return (
    <motion.div
      className={styles.emptyState}
      variants={messageVariants}
      initial="hidden"
      animate="visible"
    >
      <div className={styles.emptyIcon}>
        <RiSparklingLine className="size-8" />
      </div>
      <h2 className={styles.emptyTitle}>{repositoryName}</h2>
      <p className={styles.emptySubtitle}>
        Ask anything about this repository
      </p>
      <div className={styles.suggestedPrompts}>
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className={styles.suggestedPrompt}
            onClick={() => onSendPrompt(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>
    </motion.div>
  )
}
