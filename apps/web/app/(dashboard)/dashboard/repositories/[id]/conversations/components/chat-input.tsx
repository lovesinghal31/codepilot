"use client"

import {
  useCallback,
  useRef,
  type KeyboardEvent,
  type ChangeEvent,
} from "react"
import { motion } from "framer-motion"
import { RiArrowUpLine, RiStopCircleLine } from "@remixicon/react"
import styles from "../chat.module.css"

interface ChatInputProps {
  onSend: (message: string) => void
  onStop: () => void
  isLoading: boolean
  value: string
  onChange: (value: string) => void
}

const MAX_HEIGHT = 200

/**
 * Provides a controlled chat message input with submission and generation controls.
 *
 * @param onSend - Callback invoked with the trimmed message when submission is allowed
 * @param onStop - Callback invoked to stop message generation
 * @param isLoading - Whether message generation is in progress
 * @param value - Current input text
 * @param onChange - Callback invoked when the input text changes
 */
export function ChatInput({
  onSend,
  onStop,
  isLoading,
  value,
  onChange,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`
  }, [])

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value)
      adjustHeight()
    },
    [onChange, adjustHeight]
  )

  const handleSend = useCallback(() => {
    const trimmed = value.trim()
    if (!trimmed || isLoading) return
    onSend(trimmed)
    onChange("")

    // Reset textarea height
    requestAnimationFrame(() => {
      const el = textareaRef.current
      if (el) {
        el.style.height = "auto"
      }
    })
  }, [value, isLoading, onSend, onChange])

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
    <div className={styles.inputContainer}>
      <div className={styles.inputWrapper}>
        <motion.div
          className={styles.inputInner}
          layout
          transition={{ duration: 0.15, ease: "easeOut" }}
        >
          <textarea
            ref={textareaRef}
            className={styles.textarea}
            placeholder="Ask anything about this repository..."
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={false}
            autoFocus
          />
          <div className={styles.inputActions}>
            {isLoading ? (
              <button
                type="button"
                className={styles.stopButton}
                onClick={onStop}
                title="Stop generating"
              >
                <RiStopCircleLine className="size-5" />
              </button>
            ) : (
              <button
                type="button"
                className={styles.sendButton}
                onClick={handleSend}
                disabled={isEmpty}
                title="Send message"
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
