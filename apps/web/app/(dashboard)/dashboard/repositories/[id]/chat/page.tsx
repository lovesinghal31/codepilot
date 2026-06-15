"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import {
  RiErrorWarningLine,
  RiArrowLeftLine,
  RiLoader4Line,
} from "@remixicon/react"
import { Button } from "@repo/ui/components/button"
import { toast } from "sonner"

import type { DbRepositoryWithIngestion } from "@repo/shared/types/Repository"
import type { RepositoryChatResponse } from "@/hooks/services/ai.types"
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
      // Add user message
      const userMsg: ChatMessageData = {
        id: `user-${Date.now()}`,
        role: "user",
        content: message,
      }
      setMessages((prev) => [...prev, userMsg])

      try {
        setIsChatLoading(true)
        const response: RepositoryChatResponse =
          await AiService.askRepository(params.id, message)

        // Add assistant message
        const assistantMsg: ChatMessageData = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: response.answer,
          response,
        }
        setMessages((prev) => [...prev, assistantMsg])
      } catch (err) {
        const errMsg = getErrorMessage(err)
        toast.error(errMsg)

        // Add error as assistant message
        const errorMsg: ChatMessageData = {
          id: `error-${Date.now()}`,
          role: "assistant",
          content: `**Error:** ${errMsg}\n\nPlease try again.`,
        }
        setMessages((prev) => [...prev, errorMsg])
      } finally {
        setIsChatLoading(false)
      }
    },
    [params.id]
  )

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
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                repositoryUrl={repository.url}
                defaultBranch={repository.defaultBranch}
              />
            ))}
            {isChatLoading && <ChatLoading />}
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}

      {/* Input — pinned at bottom */}
      <ChatInput onSend={handleChat} isLoading={isChatLoading} />
    </div>
  )
}
