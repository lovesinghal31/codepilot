"use client"

import { useState } from "react"
import type { DbRepositoryWithIngestion } from "@repo/shared/types/domain/repository/repository.types"
import { useChat } from "../hooks/use-chat"
import { useAutoScroll } from "../hooks/use-auto-scroll"
import { MessageList } from "./message-list"
import { ChatInput } from "./chat-input"
import { EmptyState } from "./empty-state"
import styles from "../chat.module.css"

interface ChatLayoutProps {
  repository: DbRepositoryWithIngestion
}

/**
 * Renders the repository chat interface.
 *
 * @param repository - The repository whose conversation is displayed
 * @returns The chat layout for the repository
 */
export function ChatLayout({ repository }: ChatLayoutProps) {
  const [inputValue, setInputValue] = useState("")
  const {
    messages,
    isLoading,
    isWaitingForFirstToken,
    streamingMessageId,
    sendMessage,
    abortStream,
  } = useChat(repository.id)

  const scrollState = useAutoScroll()

  const hasMessages = messages.length > 0

  const handleSendPrompt = (prompt: string) => {
    sendMessage(prompt)
  }

  const handleSend = (message: string) => {
    sendMessage(message)
    setInputValue("")
  }

  return (
    <div className={styles.chatLayout}>
      {hasMessages ? (
        <MessageList
          messages={messages}
          isWaitingForFirstToken={isWaitingForFirstToken}
          streamingMessageId={streamingMessageId}
          repositoryUrl={repository.url}
          scrollState={scrollState}
        />
      ) : (
        <div className={styles.emptyContainer}>
          <EmptyState
            repositoryName={repository.name}
            onSendPrompt={handleSendPrompt}
          />
        </div>
      )}
      <ChatInput
        onSend={handleSend}
        onStop={abortStream}
        isLoading={isLoading}
        value={inputValue}
        onChange={setInputValue}
      />
    </div>
  )
}
