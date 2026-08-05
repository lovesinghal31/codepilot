"use client"

import { useState, memo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  RiFileTextLine,
  RiArrowDownSLine,
  RiExternalLinkLine,
} from "@remixicon/react"
import type { RepositoryChatResponse } from "@repo/shared/types/domain/ai/rag.types"
import { sourceVariants } from "./animations"
import {
  buildSourceUrl,
  getFileName,
  formatLineRange,
} from "../lib/markdown"
import styles from "../chat.module.css"

interface SourceListProps {
  sources: RepositoryChatResponse["sources"]
  repositoryUrl: string
}

export const SourceList = memo(function SourceList({
  sources,
  repositoryUrl,
}: SourceListProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  if (sources.length === 0) return null

  return (
    <div className={styles.sourceList}>
      <button
        type="button"
        className={styles.sourceToggle}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <RiFileTextLine className="size-3.5" />
        <span>
          {sources.length} source{sources.length !== 1 ? "s" : ""}
        </span>
        <motion.span
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="inline-flex"
        >
          <RiArrowDownSLine className="size-4" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            variants={sourceVariants}
            initial="collapsed"
            animate="expanded"
            exit="collapsed"
            className={styles.sourceItems}
          >
            {sources.map((source, index) => {
              const url = buildSourceUrl(
                repositoryUrl,
                source.path,
                source.startLine,
                source.endLine
              )
              const fileName = getFileName(source.path)
              const lineRange =
                source.startLine && source.endLine
                  ? formatLineRange(source.startLine, source.endLine)
                  : null

              return (
                <a
                  key={`${source.path}-${index}`}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.sourceItem}
                >
                  <div className={styles.sourceInfo}>
                    <RiFileTextLine className="size-3.5 shrink-0 text-muted-foreground" />
                    <div className={styles.sourceText}>
                      <span className={styles.sourceFileName}>
                        {fileName}
                        {source.symbolName && (
                          <span className={styles.sourceSymbol}>
                            {" "}
                            · {source.symbolName}
                          </span>
                        )}
                      </span>
                      <span className={styles.sourcePath}>
                        {source.path}
                        {lineRange && (
                          <span className={styles.sourceLines}>
                            :{lineRange}
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                  <RiExternalLinkLine className="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/source:opacity-100" />
                </a>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
})
