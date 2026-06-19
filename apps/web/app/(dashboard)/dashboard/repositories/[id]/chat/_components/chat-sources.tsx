"use client"

import { useState } from "react"
import {
  RiFileCodeLine,
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiExternalLinkLine,
} from "@remixicon/react"
import type { RepositoryChatResponse } from "@repo/shared/types/domain/ai/rag.types"
import styles from "../chat.module.css"

interface ChatSourcesProps {
  sources: RepositoryChatResponse["sources"]
  /** GitHub repository URL, e.g. https://github.com/owner/repo */
  repositoryUrl: string
  /** Default branch name, e.g. "main" */
  defaultBranch: string
}

const MAX_VISIBLE = 3

function getFileName(path: string) {
  const parts = path.split("/")
  return parts[parts.length - 1] || path
}

function buildGitHubUrl(
  repositoryUrl: string,
  branch: string,
  path: string,
  startLine: number,
  endLine: number
) {
  // Ensure no trailing slash on the repo URL
  const baseUrl = repositoryUrl.replace(/\/$/, "")
  // GitHub blob URL with line highlighting: /blob/branch/path#L10-L20
  return `${baseUrl}/blob/${branch}/${path}#L${startLine}-L${endLine}`
}

export function ChatSources({
  sources,
  repositoryUrl,
  defaultBranch,
}: ChatSourcesProps) {
  const [expanded, setExpanded] = useState(false)

  if (!sources || sources.length === 0) return null

  const visibleSources = expanded ? sources : sources.slice(0, MAX_VISIBLE)
  const hasMore = sources.length > MAX_VISIBLE

  return (
    <div className={styles.sourcesContainer}>
      <div className={styles.sourcesLabel}>
        <RiFileCodeLine className="size-3" />
        Sources ({sources.length})
      </div>
      <div className={styles.sourcesGrid}>
        {visibleSources.map((source, idx) => {
          const href = buildGitHubUrl(
            repositoryUrl,
            defaultBranch,
            source.path,
            source.startLine,
            source.endLine
          )
          return (
            <a
              key={`${source.path}-${source.startLine}-${idx}`}
              className={styles.sourcePill}
              href={href}
              target="_blank"
              rel="noreferrer"
              title={`${source.path} — Open on GitHub`}
            >
              <RiFileCodeLine className="size-3" />
              {getFileName(source.path)}
              {source.symbolName && (
                <span className={styles.sourceSymbol}>
                  · {source.symbolName}
                </span>
              )}
              <span className={styles.sourceLines}>
                L{source.startLine}–{source.endLine}
              </span>
              <RiExternalLinkLine className="size-2.5" />
            </a>
          )
        })}
      </div>
      {hasMore && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className={styles.sourcesToggle}
        >
          {expanded ? (
            <>
              <RiArrowUpSLine className="inline size-3" />
              Show less
            </>
          ) : (
            <>
              <RiArrowDownSLine className="inline size-3" />
              {sources.length - MAX_VISIBLE} more sources
            </>
          )}
        </button>
      )}
    </div>
  )
}
