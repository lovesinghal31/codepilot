"use client"

import { useCallback, useState } from "react"
import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeHighlight from "rehype-highlight"
import { RiFileCopyLine, RiCheckLine } from "@remixicon/react"

import styles from "../chat.module.css"

interface ChatMarkdownProps {
  content: string
}

/**
 * Recursively extracts plain text from React nodes.
 * Required because rehype-highlight transforms code
 * into nested <span> elements for syntax highlighting.
 */
function extractText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node)
  }

  if (Array.isArray(node)) {
    return node.map(extractText).join("")
  }

  if (node && typeof node === "object" && "props" in node) {
    return extractText(
      (
        node as React.ReactElement<{
          children?: React.ReactNode
        }>
      ).props.children
    )
  }

  return ""
}

function CodeBlock({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  const [copied, setCopied] = useState(false)

  const match = /language-(\w+)/.exec(className || "")
  const language = match?.[1] ?? "code"

  // Get clean raw text for clipboard
  const codeString = extractText(children).replace(/\n$/, "")

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(codeString)

      setCopied(true)

      const timeout = setTimeout(() => {
        setCopied(false)
      }, 2000)

      return () => clearTimeout(timeout)
    } catch (error) {
      console.error("Failed to copy code:", error)
    }
  }, [codeString])

  return (
    <div className={styles.codeBlockWrapper}>
      <div className={styles.codeBlockHeader}>
        <span className={styles.codeBlockLang}>{language}</span>

        <button
          type="button"
          onClick={handleCopy}
          className={styles.codeBlockCopy}
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <RiCheckLine className="size-3" />
              Copied
            </>
          ) : (
            <>
              <RiFileCopyLine className="size-3" />
              Copy
            </>
          )}
        </button>
      </div>

      <div className={styles.codeBlockContent}>
        <pre>
          <code className={className}>{children}</code>
        </pre>
      </div>
    </div>
  )
}

const components: Components = {
  /**
   * Override <pre> to render fenced code blocks
   * with custom CodeBlock UI.
   */
  pre({ children, ...props }) {
    const child = children as React.ReactElement<{
      className?: string
      children?: React.ReactNode
    }>

    // Ensure child exists and is a code element
    if (child && typeof child === "object" && "props" in child) {
      return (
        <CodeBlock className={child.props.className}>
          {child.props.children}
        </CodeBlock>
      )
    }

    return <pre {...props}>{children}</pre>
  },

  /**
   * Handle inline code only.
   * Fenced code blocks are handled by `pre`.
   */
  code({ className, children, ...props }) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    )
  },
}

export function ChatMarkdown({ content }: ChatMarkdownProps) {
  return (
    <div className={styles.markdown}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
