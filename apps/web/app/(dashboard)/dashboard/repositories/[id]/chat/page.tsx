"use client"

import { useRouter } from "next/navigation"
import {
  RiErrorWarningLine,
  RiArrowLeftLine,
  RiLoader4Line,
} from "@remixicon/react"
import { Button } from "@repo/ui/components/button"

import { getErrorMessage } from "@/lib/error-handler"
import { useCurrentRepository } from "@/hooks/use-current-repository"
import { ChatLayout } from "./components/chat-layout"
import styles from "./chat.module.css"

export default function RepositoryChatPage() {
  const router = useRouter()
  const {
    data: repository,
    isPending: isLoading,
    error,
  } = useCurrentRepository()

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <RiLoader4Line className="size-6 animate-spin text-muted-foreground" />
        <p className={styles.loadingText}>Loading repository…</p>
      </div>
    )
  }

  if (error || !repository) {
    return (
      <div className={styles.errorContainer}>
        <div className="flex size-12 items-center justify-center border bg-destructive/10">
          <RiErrorWarningLine className="size-6 text-destructive" />
        </div>
        <h3 className="text-sm font-semibold">Failed to load repository</h3>
        <p className="max-w-sm text-xs text-muted-foreground">
          {getErrorMessage(error) || "The repository could not be found."}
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

  return <ChatLayout repository={repository} />
}
