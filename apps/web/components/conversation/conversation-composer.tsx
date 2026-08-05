"use client"

import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent,
  type ChangeEvent,
} from "react"
import { motion } from "framer-motion"
import { RiArrowUpLine, RiStopCircleLine } from "@remixicon/react"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ConversationComposerProps {
  onSend: (message: string) => void
  onStop: () => void
  isStreaming: boolean
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MAX_HEIGHT = 200

// ---------------------------------------------------------------------------
// Component
/**
 * Provides an auto-growing composer for sending conversation messages.
 *
 * @param onSend - Callback invoked with the trimmed message text
 * @param onStop - Callback invoked to stop an active response
 * @param isStreaming - Whether a response is currently being generated
 */

export function ConversationComposer({
  onSend,
  onStop,
  isStreaming,
}: ConversationComposerProps) {
  const [value, setValue] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`
  }, [])

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      setValue(e.target.value)
      adjustHeight()
    },
    [adjustHeight]
  )

  const handleSend = useCallback(() => {
    const trimmed = value.trim()
    if (!trimmed || isStreaming) return
    onSend(trimmed)
    setValue("")

    // Reset textarea height
    requestAnimationFrame(() => {
      const el = textareaRef.current
      if (el) {
        el.style.height = "auto"
      }
    })
  }, [value, isStreaming, onSend])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend]
  )

  const isEmpty = value.trim().length === 0

  return (
    <div className="shrink-0 px-4 pb-4 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <motion.div
          className="flex items-end gap-2 rounded-3xl border border-border bg-background px-4 py-2 transition-[border-color,box-shadow] duration-150 focus-within:border-muted-foreground focus-within:shadow-[0_0_0_1px_var(--border)]"
          layout
          transition={{ duration: 0.15, ease: "easeOut" }}
        >
          <textarea
            ref={textareaRef}
            className="flex-1 resize-none border-none bg-transparent py-1.5 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
            placeholder="Ask a question about this repository…"
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={false}
            autoFocus
            style={{
              maxHeight: MAX_HEIGHT,
              scrollbarWidth: "none",
            }}
          />
          <div className="flex shrink-0 items-center">
            {isStreaming ? (
              <button
                type="button"
                className="flex size-8 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors duration-150 hover:bg-muted"
                onClick={onStop}
                title="Stop generating"
                aria-label="Stop generating"
              >
                <RiStopCircleLine className="size-5" />
              </button>
            ) : (
              <button
                type="button"
                className="flex size-8 items-center justify-center rounded-full bg-foreground text-background transition-opacity duration-150 hover:opacity-85 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
                onClick={handleSend}
                disabled={isEmpty}
                title="Send message"
                aria-label="Send message"
              >
                <RiArrowUpLine className="size-5" />
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
