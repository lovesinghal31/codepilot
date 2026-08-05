"use client"

import { useEffect } from "react"
import type { ChatMessageData } from "../hooks/use-chat"
import type { useAutoScroll } from "../hooks/use-auto-scroll"
import { Message } from "./message"
import { ScrollToBottom } from "./scroll-to-bottom"
import styles from "../chat.module.css"

interface MessageListProps {
  messages: ChatMessageData[]
  isWaitingForFirstToken: boolean
  streamingMessageId: string | null
  repositoryUrl: string
  scrollState: ReturnType<typeof useAutoScroll>
}

export function MessageList({
  messages,
  isWaitingForFirstToken,
  streamingMessageId,
  repositoryUrl,
  scrollState,
}: MessageListProps) {
  const { containerRef, showScrollButton, scrollToBottom, autoScroll } =
    scrollState

  // Auto-scroll on new content
  useEffect(() => {
    autoScroll()
  }, [messages, autoScroll])

  return (
    <div className={styles.messageListContainer} ref={containerRef}>
      <div className={styles.messageListInner}>
        {messages.map((msg) => {
          const isThisWaiting =
            isWaitingForFirstToken &&
            msg.role === "assistant" &&
            msg.content === ""
          const isThisStreaming = streamingMessageId === msg.id

          return (
            <Message
              key={msg.id}
              message={msg}
              isWaitingForFirstToken={isThisWaiting}
              isStreaming={isThisStreaming}
              repositoryUrl={repositoryUrl}
            />
          )
        })}
      </div>
      <ScrollToBottom
        visible={showScrollButton}
        onClick={() => scrollToBottom(true)}
      />
    </div>
  )
}
