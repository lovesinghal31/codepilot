"use client"

import { useCallback, useMemo, useState } from "react"
import { toast } from "sonner"
import type { RepositoryChatResponse } from "@repo/shared/types/domain/ai/rag.types"
import { getErrorMessage } from "@/lib/error-handler"
import { useStream } from "./use-stream"

export interface ChatMessageData {
  id: string
  role: "user" | "assistant"
  content: string
  response?: RepositoryChatResponse
}

/**
 * Manages repository chat messages, streaming state, and stream cancellation.
 *
 * @param repositoryId - The repository identifier used for chat requests
 * @returns The chat messages, loading and streaming state, message-sending function, and stream-abort function
 */
export function useChat(repositoryId: string) {
  const [messages, setMessages] = useState<ChatMessageData[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { streamMessage, abortStream } = useStream(repositoryId)

  const sendMessage = useCallback(
    async (message: string) => {
      const trimmed = message.trim()
      if (!trimmed || isLoading) return

      const userMessageId = `user-${Date.now()}`
      const assistantMessageId = `assistant-${Date.now()}`

      const userMsg: ChatMessageData = {
        id: userMessageId,
        role: "user",
        content: trimmed,
      }

      const assistantMsg: ChatMessageData = {
        id: assistantMessageId,
        role: "assistant",
        content: "",
        response: {
          answer: "",
          sources: [],
        },
      }

      setMessages((prev) => [...prev, userMsg, assistantMsg])
      setIsLoading(true)

      let finalAnswer = ""
      let finalSources: RepositoryChatResponse["sources"] = []

      try {
        await streamMessage(trimmed, {
          onToken: (content: string) => {
            finalAnswer += content
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessageId
                  ? {
                      ...msg,
                      content: finalAnswer,
                      response: {
                        answer: finalAnswer,
                        sources: finalSources,
                      },
                    }
                  : msg
              )
            )
          },
          onSources: (sources: RepositoryChatResponse["sources"]) => {
            finalSources = sources
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessageId
                  ? {
                      ...msg,
                      response: {
                        answer: finalAnswer,
                        sources: finalSources,
                      },
                    }
                  : msg
              )
            )
          },
          onDone: () => {
            // Stream complete — handled by finally
          },
          onError: (errorMessage: string) => {
            throw new Error(errorMessage)
          },
        })
      } catch (err) {
        const errMsg = getErrorMessage(err)
        toast.error(errMsg)
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? {
                  ...msg,
                  content: `Error: ${errMsg}\n\nPlease try again.`,
                }
              : msg
          )
        )
      } finally {
        setIsLoading(false)
      }
    },
    [isLoading, streamMessage]
  )

  const lastAssistantMsg = useMemo(
    () => [...messages].reverse().find((m) => m.role === "assistant"),
    [messages]
  )

  const isWaitingForFirstToken =
    isLoading && !!lastAssistantMsg && lastAssistantMsg.content === ""

  const streamingMessageId =
    isLoading && lastAssistantMsg && lastAssistantMsg.content !== ""
      ? lastAssistantMsg.id
      : null

  return {
    messages,
    isLoading,
    isWaitingForFirstToken,
    streamingMessageId,
    sendMessage,
    abortStream,
  }
}
