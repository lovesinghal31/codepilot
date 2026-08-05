"use client"

import { useCallback, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { queryKeys } from "@/lib/react-query/query-keys"
import type { Source } from "@repo/shared/types/domain/conversation/conversation.types"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ConversationStreamParams {
  repositoryId: string
  conversationId: string
}

export interface OptimisticUserMessage {
  id: string
  content: string
  createdAt: Date
}

interface UseConversationStreamReturn {
  sendMessage: (message: string) => void
  stop: () => void
  reset: () => void
  isStreaming: boolean
  isWaitingForFirstToken: boolean
  streamContent: string
  sources: Source[]
  error: string | null
  optimisticUserMessage: OptimisticUserMessage | null
}

// ---------------------------------------------------------------------------
// SSE parser
// ---------------------------------------------------------------------------

interface ParsedSSEEvent {
  event: string
  data: string
}

/**
 * Parses complete server-sent event chunks from a buffer while preserving incomplete trailing data.
 *
 * @param buffer - The buffered server-sent event data
 * @returns Parsed events and any incomplete trailing chunk
 */
function parseSSEChunks(buffer: string): {
  events: ParsedSSEEvent[]
  remaining: string
} {
  const chunks = buffer.split("\n\n")
  const remaining = chunks.pop() ?? ""
  const events: ParsedSSEEvent[] = []

  for (const chunk of chunks) {
    if (!chunk.trim()) continue

    const lines = chunk.split("\n")
    const event = lines
      .find((l) => l.startsWith("event:"))
      ?.replace("event: ", "")
    const data = lines
      .find((l) => l.startsWith("data:"))
      ?.replace("data: ", "")

    if (event && data) {
      events.push({ event, data })
    }
  }

  return { events, remaining }
}

// ---------------------------------------------------------------------------
// Hook
/**
 * Manages sending messages and consuming streamed responses for a conversation.
 *
 * @param params - Identifies the repository and conversation to use.
 * @returns Actions and state for sending, stopping, resetting, and monitoring the conversation stream.
 */

export function useConversationStream(
  params: ConversationStreamParams
): UseConversationStreamReturn {
  const { repositoryId, conversationId } = params
  const queryClient = useQueryClient()

  const abortControllerRef = useRef<AbortController | null>(null)

  const [isStreaming, setIsStreaming] = useState(false)
  const [isWaitingForFirstToken, setIsWaitingForFirstToken] = useState(false)
  const [streamContent, setStreamContent] = useState("")
  const [sources, setSources] = useState<Source[]>([])
  const [error, setError] = useState<string | null>(null)
  const [optimisticUserMessage, setOptimisticUserMessage] =
    useState<OptimisticUserMessage | null>(null)

  const resetStreamState = useCallback(() => {
    setIsStreaming(false)
    setIsWaitingForFirstToken(false)
    setStreamContent("")
    setSources([])
    setError(null)
    setOptimisticUserMessage(null)
  }, [])

  const invalidateMessages = useCallback(() => {
    // Invalidate all message queries for this conversation
    void queryClient.invalidateQueries({
      queryKey: queryKeys.conversation.byId({
        repositoryId,
        conversationId,
      }),
    })
    // Use a broader key prefix to catch all message query variations
    void queryClient.invalidateQueries({
      predicate: (query) => {
        const key = query.queryKey
        return (
          Array.isArray(key) &&
          key.includes("conversations") &&
          key.includes(repositoryId) &&
          key.includes(conversationId) &&
          key.includes("messages")
        )
      },
    })
  }, [queryClient, repositoryId, conversationId])

  const stop = useCallback(() => {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    setIsStreaming(false)
    setIsWaitingForFirstToken(false)
  }, [])

  const sendMessage = useCallback(
    (message: string) => {
      const trimmed = message.trim()
      if (!trimmed || isStreaming) return

      // Abort any previous request
      abortControllerRef.current?.abort()
      const controller = new AbortController()
      abortControllerRef.current = controller

      // Reset previous state
      setError(null)
      setStreamContent("")
      setSources([])

      // Optimistic user message
      setOptimisticUserMessage({
        id: `optimistic-user-${Date.now()}`,
        content: trimmed,
        createdAt: new Date(),
      })

      setIsStreaming(true)
      setIsWaitingForFirstToken(true)

      // Accumulated content for functional state updates
      let accumulated = ""

      const run = async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/conversations/repositories/${repositoryId}/conversations/${conversationId}/messages`,
            {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ message: trimmed }),
              signal: controller.signal,
            }
          )

          if (!response.ok) {
            const errorBody = await response.text().catch(() => "")
            let errorMessage = "Failed to send message"
            try {
              const parsed = JSON.parse(errorBody)
              if (parsed.message) errorMessage = parsed.message
            } catch {
              // Use default message
            }
            throw new Error(errorMessage)
          }

          const reader = response.body?.getReader()
          if (!reader) {
            throw new Error("No stream reader available")
          }

          const decoder = new TextDecoder()
          let buffer = ""

          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            buffer += decoder.decode(value, { stream: true })
            const { events, remaining } = parseSSEChunks(buffer)
            buffer = remaining

            for (const sse of events) {
              let parsed: Record<string, unknown>
              try {
                parsed = JSON.parse(sse.data)
              } catch {
                continue // Skip malformed JSON
              }

              switch (sse.event) {
                case "token": {
                  const content = parsed.content as string
                  accumulated += content
                  setStreamContent(accumulated)
                  setIsWaitingForFirstToken(false)
                  break
                }
                case "sources": {
                  const sourcesData = parsed.sources as Source[]
                  setSources(sourcesData)
                  break
                }
                case "done": {
                  // Stream complete — invalidate queries to fetch persisted messages
                  setIsStreaming(false)
                  setIsWaitingForFirstToken(false)
                  invalidateMessages()
                  // Small delay to let the query refetch before clearing streaming state
                  // This prevents a visual "flash" where no assistant message is shown
                  setTimeout(() => {
                    setStreamContent("")
                    setSources([])
                    setOptimisticUserMessage(null)
                  }, 300)
                  return
                }
                case "error": {
                  throw new Error(
                    (parsed.message as string) ?? "Streaming failed"
                  )
                }
              }
            }
          }
        } catch (err) {
          if ((err as Error).name === "AbortError") {
            // User-initiated cancellation — silent
            return
          }

          const errorMsg =
            err instanceof Error ? err.message : "An unknown error occurred"
          setError(errorMsg)
          toast.error(errorMsg)

          // Keep optimistic user message for retry, remove streaming state
          setStreamContent("")
          setSources([])
          setIsStreaming(false)
          setIsWaitingForFirstToken(false)
        }
      }

      void run()
    },
    [isStreaming, repositoryId, conversationId, invalidateMessages]
  )

  const reset = useCallback(() => {
    stop()
    resetStreamState()
  }, [stop, resetStreamState])

  return {
    sendMessage,
    stop,
    reset,
    isStreaming,
    isWaitingForFirstToken,
    streamContent,
    sources,
    error,
    optimisticUserMessage,
  }
}
