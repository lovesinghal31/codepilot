"use client"

import { useCallback, useRef } from "react"
import type { RepositoryChatResponse } from "@repo/shared/types/domain/ai/rag.types"

interface StreamCallbacks {
  onToken: (content: string) => void
  onSources: (sources: RepositoryChatResponse["sources"]) => void
  onDone: () => void
  onError: (error: string) => void
}

/**
 * Provides controls for streaming AI responses for a repository.
 *
 * @param repositoryId - The repository whose AI responses should be streamed
 * @returns An object containing functions to start a message stream and abort the active stream
 */
export function useStream(repositoryId: string) {
  const abortControllerRef = useRef<AbortController | null>(null)

  const streamMessage = useCallback(
    async (message: string, callbacks: StreamCallbacks) => {
      abortControllerRef.current?.abort()
      const controller = new AbortController()
      abortControllerRef.current = controller

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/ai/repositories/${repositoryId}/ask/stream`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              message,
            }),
            signal: controller.signal,
          }
        )

        if (!response.ok) {
          throw new Error("Failed to stream response")
        }

        const reader = response.body?.getReader()
        if (!reader) {
          throw new Error("No stream reader found")
        }

        const decoder = new TextDecoder()
        let buffer = ""

        while (true) {
          const { done, value } = await reader.read()
          if (done) {
            break
          }

          buffer += decoder.decode(value, {
            stream: true,
          })

          const chunks = buffer.split("\n\n")
          buffer = chunks.pop() ?? ""

          for (const chunk of chunks) {
            const lines = chunk.split("\n")
            const event = lines
              .find((l) => l.startsWith("event:"))
              ?.replace("event: ", "")
            const data = lines
              .find((l) => l.startsWith("data:"))
              ?.replace("data: ", "")

            if (!event || !data) {
              continue
            }

            const parsed = JSON.parse(data)

            switch (event) {
              case "token": {
                callbacks.onToken(parsed.content)
                break
              }
              case "sources": {
                callbacks.onSources(parsed.sources)
                break
              }
              case "done":
                callbacks.onDone()
                break
              case "error":
                throw new Error(parsed.message ?? "Streaming failed")
            }
          }
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          return
        }
        callbacks.onError(
          err instanceof Error ? err.message : "An unknown error occurred"
        )
      }
    },
    [repositoryId]
  )

  const abortStream = useCallback(() => {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
  }, [])

  return { streamMessage, abortStream }
}
