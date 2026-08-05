"use client"

import { memo, type ComponentPropsWithoutRef } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import remarkBreaks from "remark-breaks"
import rehypeSanitize, { defaultSchema } from "rehype-sanitize"
import { CodeBlock } from "./code-block"
import "../../(with-repo-layout)/search-highlight.css"
import styles from "../chat.module.css"

const sanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [
      ...(defaultSchema.attributes?.code ?? []),
      ["className", /^hljs$/, /^language-/],
    ],
    span: [
      ...(defaultSchema.attributes?.span ?? []),
      ["className", /^hljs-/],
    ],
  },
}

interface MarkdownProps {
  content: string
  isStreaming?: boolean
}

export const Markdown = memo(function Markdown({
  content,
  isStreaming = false,
}: MarkdownProps) {
  const displayContent = isStreaming ? `${content} ▋` : content
  return (
    <div className={styles.markdown}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        rehypePlugins={[
          [rehypeSanitize, sanitizeSchema],
        ]}
        components={{
          pre({ children }) {
            return <>{children}</>
          },
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className ?? "")
            const codeContent = String(children).replace(/\n$/, "")

            // Check if this is an inline code vs a code block
            const isInline = !match && !codeContent.includes("\n")

            if (isInline) {
              return (
                <code className={styles.inlineCode} {...props}>
                  {children}
                </code>
              )
            }

            return (
              <CodeBlock
                language={match?.[1] ?? ""}
                value={codeContent}
              />
            )
          },
          a({ href, children, ...props }: ComponentPropsWithoutRef<"a">) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.markdownLink}
                {...props}
              >
                {children}
              </a>
            )
          },
          table({ children, ...props }: ComponentPropsWithoutRef<"table">) {
            return (
              <div className={styles.tableWrapper}>
                <table className={styles.markdownTable} {...props}>
                  {children}
                </table>
              </div>
            )
          },
          blockquote({
            children,
            ...props
          }: ComponentPropsWithoutRef<"blockquote">) {
            return (
              <blockquote className={styles.blockquote} {...props}>
                {children}
              </blockquote>
            )
          },
        }}
      >
        {displayContent}
      </ReactMarkdown>
    </div>
  )
})
