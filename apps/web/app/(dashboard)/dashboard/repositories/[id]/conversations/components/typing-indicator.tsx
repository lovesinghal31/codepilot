"use client"

import styles from "../chat.module.css"

/**
 * Renders an accessible loading indicator with animated dots.
 */
export function TypingIndicator() {
  return (
    <div className={styles.typingIndicator} aria-label="Loading response">
      <span className={styles.typingDot} />
      <span className={styles.typingDot} />
      <span className={styles.typingDot} />
    </div>
  )
}
