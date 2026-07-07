"use client"

import { memo } from "react"
import type { ChatMessageData } from "../hooks/use-chat"
import { UserMessage } from "./user-message"
import { AssistantMessage } from "./assistant-message"

interface MessageProps {
  message: ChatMessageData
  isWaitingForFirstToken: boolean
  isStreaming: boolean
  repositoryUrl: string
}

export const Message = memo(function Message({
  message,
  isWaitingForFirstToken,
  isStreaming,
  repositoryUrl,
}: MessageProps) {
  if (message.role === "user") {
    return <UserMessage content={message.content} />
  }

  return (
    <AssistantMessage
      content={message.content}
      response={message.response}
      isWaitingForFirstToken={isWaitingForFirstToken}
      isStreaming={isStreaming}
      repositoryUrl={repositoryUrl}
    />
  )
})
