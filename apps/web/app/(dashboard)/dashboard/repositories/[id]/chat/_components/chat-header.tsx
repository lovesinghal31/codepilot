"use client"

import {
  RiArrowLeftLine,
  RiLockLine,
  RiGlobalLine,
  RiGitBranchLine,
  RiFileTextLine,
  RiPuzzleLine,
  RiArrowRightUpLine,
} from "@remixicon/react"
import { Button } from "@repo/ui/components/button"
import { Badge } from "@repo/ui/components/badge"
import type { DbRepositoryWithIngestion } from "@repo/shared/types/domain/repository/repository.types"
import { useRouter } from "next/navigation"
import styles from "../chat.module.css"

interface ChatHeaderProps {
  repository: DbRepositoryWithIngestion
}

export function ChatHeader({ repository }: ChatHeaderProps) {
  const router = useRouter()

  return (
    <div className={styles.chatHeader}>
      <div className={styles.chatHeaderInfo}>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() =>
            router.push(`/dashboard/repositories/${repository.id}`)
          }
          aria-label="Back to repository"
        >
          <RiArrowLeftLine className="size-4" />
        </Button>
        <div className={styles.chatHeaderMeta}>
          <div className={styles.chatHeaderName}>
            {repository.name}
            <Badge
              variant={repository.isPrivate ? "secondary" : "outline"}
              className="ml-2 align-middle"
            >
              {repository.isPrivate ? (
                <RiLockLine className="size-2.5" />
              ) : (
                <RiGlobalLine className="size-2.5" />
              )}
              {repository.isPrivate ? "Private" : "Public"}
            </Badge>
          </div>
          <div className={styles.chatHeaderDescription}>
            {repository.fullName}
            {repository.description && ` — ${repository.description}`}
          </div>
        </div>
      </div>
      <div className={styles.chatHeaderStats}>
        <div className={styles.chatHeaderStat}>
          <RiGitBranchLine className="size-3" />
          {repository.defaultBranch}
        </div>
        <div className={styles.chatHeaderStat}>
          <RiFileTextLine className="size-3" />
          {repository.totalFiles.toLocaleString()} files
        </div>
        <div className={styles.chatHeaderStat}>
          <RiPuzzleLine className="size-3" />
          {repository.totalChunks.toLocaleString()} chunks
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => window.open(repository.url, "_blank", "noreferrer")}
          aria-label="View on GitHub"
        >
          <RiArrowRightUpLine className="size-3.5" />
        </Button>
      </div>
    </div>
  )
}
