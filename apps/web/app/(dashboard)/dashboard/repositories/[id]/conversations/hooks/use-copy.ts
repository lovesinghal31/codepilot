"use client"

import { useCallback, useRef, useState } from "react"
import { toast } from "sonner"

/**
 * Provides clipboard-copy functionality and tracks the copied state.
 *
 * @returns An object containing the `copy` function and `isCopied` state, which resets after two seconds following a successful copy
 */
export function useCopy() {
  const [isCopied, setIsCopied] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setIsCopied(true)
      toast.success("Copied to clipboard")

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      timeoutRef.current = setTimeout(() => {
        setIsCopied(false)
        timeoutRef.current = null
      }, 2000)
    } catch {
      toast.error("Failed to copy")
    }
  }, [])

  return { copy, isCopied }
}
