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

function CodeBlock({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  const [copied, setCopied] = useState(false)
  const match = /language-(\w+)/.exec(className || "")
  const language = match ? match[1] : ""
  const codeString = String(children).replace(/\n$/, "")

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(codeString)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [codeString])

  return (
    <div className={styles.codeBlockWrapper}>
      <div className={styles.codeBlockHeader}>
        <span className={styles.codeBlockLang}>{language || "code"}</span>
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
  // Override <pre> to render fenced code blocks with our custom CodeBlock.
  // react-markdown renders fenced code as <pre><code className="language-x">...
  // We intercept at the <pre> level to wrap it in our styled block.
  pre({ children, ...props }) {
    const child = children as React.ReactElement<{
      className?: string
      children?: React.ReactNode
    }>
    // Check if the child is a <code> element (fenced code block)
    if (child && typeof child === "object" && "props" in child) {
      return (
        <CodeBlock className={child.props.className}>
          {child.props.children}
        </CodeBlock>
      )
    }
    return <pre {...props}>{children}</pre>
  },
  // Only handle inline <code> (not inside <pre>).
  // Fenced code blocks are handled by the `pre` override above.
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
