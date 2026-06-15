"use client"

import {
  RiChat1Line,
  RiCodeLine,
  RiQuestionLine,
  RiFlowChart,
  RiSettings3Line,
} from "@remixicon/react"
import styles from "../chat.module.css"

interface ChatWelcomeProps {
  repositoryName: string
  onSuggestionClick: (message: string) => void
}

const SUGGESTIONS = [
  {
    icon: RiFlowChart,
    text: "Explain the overall architecture of this project",
  },
  {
    icon: RiCodeLine,
    text: "What are the main dependencies and how are they used?",
  },
  {
    icon: RiQuestionLine,
    text: "How is authentication and authorization handled?",
  },
  {
    icon: RiSettings3Line,
    text: "What is the project structure and file organization?",
  },
]

export function ChatWelcome({
  repositoryName,
  onSuggestionClick,
}: ChatWelcomeProps) {
  return (
    <div className={styles.welcomeContainer}>
      <div className={styles.welcomeIcon}>
        <RiChat1Line className="size-6" />
      </div>
      <h2 className={styles.welcomeTitle}>Chat with {repositoryName}</h2>
      <p className={styles.welcomeSubtitle}>
        Ask questions about the codebase and get answers grounded in the actual
        source code. Try one of the suggestions below to get started.
      </p>
      <div className={styles.suggestionsGrid}>
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion.text}
            type="button"
            className={styles.suggestionButton}
            onClick={() => onSuggestionClick(suggestion.text)}
          >
            <suggestion.icon className={`size-4 ${styles.suggestionIcon}`} />
            {suggestion.text}
          </button>
        ))}
      </div>
    </div>
  )
}
