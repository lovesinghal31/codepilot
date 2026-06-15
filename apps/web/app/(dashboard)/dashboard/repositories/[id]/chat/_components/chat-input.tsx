"use client"

import { useCallback, useRef, KeyboardEvent, useEffect } from "react"
import { RiSendPlane2Fill, RiLoader4Line } from "@remixicon/react"
import styles from "../chat.module.css"

interface ChatInputProps {
  onSend: (message: string) => void
  isLoading: boolean
}

export function ChatInput({ onSend, isLoading }: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = "auto"
    textarea.style.height = `${Math.min(textarea.scrollHeight, 96)}px`
  }, [])

  // Focus textarea on mount
  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  const handleSend = useCallback(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    const value = textarea.value.trim()
    if (!value || isLoading) return
    onSend(value)
    textarea.value = ""
    textarea.style.height = "auto"
  }, [onSend, isLoading])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend]
  )

  return (
    <div className={styles.inputArea}>
      <div className={styles.inputInner}>
        <div className={styles.inputRow}>
          <textarea
            ref={textareaRef}
            className={styles.inputTextarea}
            placeholder="Ask anything about this repository…"
            rows={1}
            onInput={adjustHeight}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          />
          <button
            type="button"
            className={styles.inputSendButton}
            onClick={handleSend}
            disabled={isLoading}
            aria-label="Send message"
          >
            {isLoading ? (
              <RiLoader4Line className="size-4 animate-spin" />
            ) : (
              <RiSendPlane2Fill className="size-4" />
            )}
          </button>
        </div>
        <div className={styles.inputHint}>
          <kbd className={styles.inputKbd}>Enter</kbd>
          <span>to send</span>
          <kbd className={styles.inputKbd}>Shift + Enter</kbd>
          <span>for new line</span>
        </div>
      </div>
    </div>
  )
}
