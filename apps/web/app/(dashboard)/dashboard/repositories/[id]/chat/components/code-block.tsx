"use client"

import { memo, useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import hljs from "highlight.js"
import {
  RiFileCopyLine,
  RiCheckLine,
  RiCodeLine,
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiTextWrap,
} from "@remixicon/react"
import { useCopy } from "../hooks/use-copy"
import { copyButtonVariants } from "./animations"
import styles from "../chat.module.css"

const MAX_VISIBLE_LINES = 25

interface CodeBlockProps {
  language: string
  value: string
}

export const CodeBlock = memo(function CodeBlock({
  language,
  value,
}: CodeBlockProps) {
  const { copy, isCopied } = useCopy()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isWrapped, setIsWrapped] = useState(false)

  const lines = value.split("\n")
  const isLong = lines.length > MAX_VISIBLE_LINES
  const shouldCollapse = isLong && isCollapsed

  const displayedCode = shouldCollapse
    ? lines.slice(0, MAX_VISIBLE_LINES).join("\n")
    : value

  const displayLanguage = language || "text"

  const highlightedHtml = useMemo(() => {
    try {
      if (language && hljs.getLanguage(language)) {
        return hljs.highlight(displayedCode, { language }).value
      }
      return hljs.highlightAuto(displayedCode).value
    } catch {
      return displayedCode
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
    }
  }, [displayedCode, language])

  return (
    <div className={styles.codeBlock}>
      <div className={styles.codeHeader}>
        <div className={styles.codeLanguage}>
          <RiCodeLine className="size-3" />
          <span>{displayLanguage}</span>
        </div>
        <div className={styles.codeActions}>
          <button
            type="button"
            className={styles.codeActionButton}
            onClick={() => setIsWrapped(!isWrapped)}
            title={isWrapped ? "Disable wrap" : "Enable wrap"}
          >
            <RiTextWrap className="size-3.5" />
          </button>
          <motion.button
            type="button"
            className={styles.codeActionButton}
            onClick={() => copy(value)}
            title="Copy code"
            variants={copyButtonVariants}
            animate={isCopied ? "copied" : "idle"}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isCopied ? (
                <motion.span
                  key="check"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                >
                  <RiCheckLine className="size-3.5 text-emerald-500" />
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                >
                  <RiFileCopyLine className="size-3.5" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
      <div className={styles.codeContent}>
        <div className={styles.lineNumbers} aria-hidden="true">
          {(shouldCollapse
            ? lines.slice(0, MAX_VISIBLE_LINES)
            : lines
          ).map((_, i) => (
            <span key={i} className={styles.lineNumber}>
              {i + 1}
            </span>
          ))}
        </div>
        <pre
          className={`${styles.codePreBlock} ${isWrapped ? styles.codeWrapped : ""}`}
        >
          <code
            className={`hljs language-${displayLanguage}`}
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
          />
        </pre>
      </div>
      {isLong && (
        <button
          type="button"
          className={styles.codeCollapseButton}
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? (
            <>
              <RiArrowDownSLine className="size-3.5" />
              Show all {lines.length} lines
            </>
          ) : (
            <>
              <RiArrowUpSLine className="size-3.5" />
              Collapse
            </>
          )}
        </button>
      )}
    </div>
  )
})
