"use client"

import { useCallback, useEffect, useRef, useState } from "react"

const SCROLL_THRESHOLD = 100

/**
 * Tracks a scroll container's position and provides controls for scrolling to its bottom.
 *
 * @returns The container ref, bottom-position state, scroll-button visibility state, and scrolling callbacks.
 */
export function useAutoScroll() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isAtBottom, setIsAtBottom] = useState(true)
  const [showScrollButton, setShowScrollButton] = useState(false)
  const isAutoScrollingRef = useRef(true)

  const checkIfAtBottom = useCallback(() => {
    const el = containerRef.current
    if (!el) return

    const distanceFromBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight
    const atBottom = distanceFromBottom <= SCROLL_THRESHOLD

    setIsAtBottom(atBottom)
    setShowScrollButton(!atBottom)
    isAutoScrollingRef.current = atBottom
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    el.addEventListener("scroll", checkIfAtBottom, { passive: true })
    return () => el.removeEventListener("scroll", checkIfAtBottom)
  }, [checkIfAtBottom])

  const scrollToBottom = useCallback((smooth = true) => {
    const el = containerRef.current
    if (!el) return

    isAutoScrollingRef.current = true
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? "smooth" : "instant",
    })
  }, [])

  const autoScroll = useCallback(() => {
    if (!isAutoScrollingRef.current) return

    const el = containerRef.current
    if (!el) return

    el.scrollTo({
      top: el.scrollHeight,
      behavior: "instant",
    })
  }, [])

  return {
    containerRef,
    isAtBottom,
    showScrollButton,
    scrollToBottom,
    autoScroll,
  }
}
