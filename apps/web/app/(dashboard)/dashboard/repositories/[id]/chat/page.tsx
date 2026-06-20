"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import {
  RiErrorWarningLine,
  RiArrowLeftLine,
  RiLoader4Line,
} from "@remixicon/react"
import { Button } from "@repo/ui/components/button"
import { toast } from "sonner"

import type { DbRepositoryWithIngestion } from "@repo/shared/types/domain/repository/repository.types"
import type { RepositoryChatResponse } from "@repo/shared/types/domain/ai/rag.types"
import { RepoService } from "@/hooks/services/repo"
import { AiService } from "@/hooks/services/ai"
import { getErrorMessage } from "@/lib/error-handler"

import { ChatHeader } from "./_components/chat-header"
import { ChatWelcome } from "./_components/chat-welcome"
import { ChatMessage, type ChatMessageData } from "./_components/chat-message"
import { ChatLoading } from "./_components/chat-loading"
import { ChatInput } from "./_components/chat-input"
import styles from "./chat.module.css"

export default function RepositoryChatPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const [isLoading, setIsLoading] = useState(true)
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [repository, setRepository] =
    useState<DbRepositoryWithIngestion | null>(null)
  const [messages, setMessages] = useState<ChatMessageData[]>([])

  // Fetch repository on mount
  useEffect(() => {
    let isMounted = true
    async function fetchRepository() {
      try {
        setIsLoading(true)
        setError(null)
        const repo = await RepoService.getRepositoryById(params.id)
        if (isMounted) {
          setRepository(repo)
        }
      } catch (err) {
        const message = getErrorMessage(err)
        if (isMounted) {
          setError(message)
        }
        toast.error(message)
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }
    fetchRepository()

    return () => {
      isMounted = false
    }
  }, [params.id])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isChatLoading])

  const handleChat = useCallback(
    async (message: string) => {
      /**
       * user message
       */
      const userMessageId = `user-${Date.now()}`
      const assistantMessageId = `assistant-${Date.now()}`
      const userMsg: ChatMessageData = {
        id: userMessageId,
        role: "user",
        content: message,
      }
      /**
       * placeholder assistant
       */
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
      setIsChatLoading(true)
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/ai/repositories/${params.id}/ask/stream`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              message,
            }),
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
        let finalAnswer = ""
        let finalSources: RepositoryChatResponse["sources"] = []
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
              /**
               * stream token
               */
              case "token": {
                finalAnswer += parsed.content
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
                break
              }
              /**
               * sources
               */
              case "sources": {
                finalSources = parsed.sources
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
                break
              }
              /**
               * done
               */
              case "done":
                break
              /**
               * error
               */
              case "error":
                throw new Error(parsed.message ?? "Streaming failed")
            }
          }
        }
      } catch (err) {
        const errMsg = getErrorMessage(err)
        toast.error(errMsg)
        setMessages((prev) => [
          ...prev,
          {
            id: `error-${Date.now()}`,
            role: "assistant",
            content: `Error: ${errMsg}\n\nPlease try again.`,
          },
        ])
      } finally {
        setIsChatLoading(false)
      }
    },
    [params.id]
  )

  /**
   * Derive streaming state from the messages array:
   * - The last assistant message is the one being streamed
   * - If it has no content yet, show the loading dots
   * - If it has content, show a blinking cursor on that message
   */
  const lastAssistantMsg = useMemo(
    () => [...messages].reverse().find((m) => m.role === "assistant"),
    [messages]
  )
  const isWaitingForFirstToken =
    isChatLoading && !!lastAssistantMsg && lastAssistantMsg.content === ""
  const streamingMessageId =
    isChatLoading && lastAssistantMsg && lastAssistantMsg.content !== ""
      ? lastAssistantMsg.id
      : null

  // Loading state
  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <RiLoader4Line className="size-6 animate-spin text-muted-foreground" />
        <p className={styles.loadingText}>Loading repository…</p>
      </div>
    )
  }

  // Error state
  if (error || !repository) {
    return (
      <div className={styles.errorContainer}>
        <div className="flex size-12 items-center justify-center border bg-destructive/10">
          <RiErrorWarningLine className="size-6 text-destructive" />
        </div>
        <h3 className="text-sm font-semibold">Failed to load repository</h3>
        <p className="max-w-sm text-xs text-muted-foreground">
          {error || "The repository could not be found."}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/dashboard/repositories")}
          >
            <RiArrowLeftLine className="size-3.5" />
            Back to Repositories
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.chatContainer}>
      {/* Header — pinned at top */}
      <ChatHeader repository={repository} />

      {/* Scrollable content area */}
      {messages.length === 0 && !isChatLoading ? (
        <ChatWelcome
          repositoryName={repository.name}
          onSuggestionClick={handleChat}
        />
      ) : (
        <div className={styles.messagesArea}>
          <div className={styles.messagesInner}>
            {messages.map((msg) => {
              // Hide the empty placeholder while "Thinking…" is shown
              if (isWaitingForFirstToken && msg.id === lastAssistantMsg?.id) {
                return null
              }
              return (
                <ChatMessage
                  key={msg.id}
                  message={msg}
                  repositoryUrl={repository.url}
                  defaultBranch={repository.defaultBranch}
                  isStreaming={msg.id === streamingMessageId}
                />
              )
            })}
            {isWaitingForFirstToken && <ChatLoading />}
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}

      {/* Input — pinned at bottom */}
      <ChatInput onSend={handleChat} isLoading={isChatLoading} />
    </div>
  )
}
