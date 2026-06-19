"use client"

import { RiRobot2Line, RiUser3Line } from "@remixicon/react"
import type { RepositoryChatResponse } from "@repo/shared/types/domain/ai/rag.types"
import { ChatMarkdown } from "./chat-markdown"
import { ChatSources } from "./chat-sources"
import styles from "../chat.module.css"

export interface ChatMessageData {
  id: string
  role: "user" | "assistant"
  content: string
  response?: RepositoryChatResponse
}

interface ChatMessageProps {
  message: ChatMessageData
  /** GitHub repository URL, e.g. https://github.com/owner/repo */
  repositoryUrl: string
  /** Default branch name, e.g. "main" */
  defaultBranch: string
  /** Whether this message is currently being streamed */
  isStreaming?: boolean
}

export function ChatMessage({
  message,
  repositoryUrl,
  defaultBranch,
  isStreaming = false,
}: ChatMessageProps) {
  const isUser = message.role === "user"

  return (
    <div
      className={`${styles.messageRow} ${isUser ? styles.messageRowUser : styles.messageRowAssistant}`}
    >
      {!isUser && (
        <div className={styles.messageAvatar}>
          <RiRobot2Line className="size-3.5" />
        </div>
      )}
      <div>
        <div
          className={`${styles.messageBubble} ${isUser ? styles.messageBubbleUser : styles.messageBubbleAssistant}`}
        >
          {isUser ? (
            message.content
          ) : (
            <>
              <ChatMarkdown content={message.content} />
              {isStreaming && (
                <span className={styles.streamingCursor} aria-hidden="true" />
              )}
            </>
          )}
        </div>
        {!isUser &&
          message.response?.sources &&
          message.response.sources.length > 0 &&
          !isStreaming && (
            <ChatSources
              sources={message.response.sources}
              repositoryUrl={repositoryUrl}
              defaultBranch={defaultBranch}
            />
          )}
      </div>
      {isUser && (
        <div className={styles.messageAvatar}>
          <RiUser3Line className="size-3.5" />
        </div>
      )}
    </div>
  )
}
