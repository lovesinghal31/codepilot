"use client"

import { RiRobot2Line } from "@remixicon/react"
import styles from "../chat.module.css"

export function ChatLoading() {
  return (
    <div className={styles.typingRow}>
      <div className={styles.messageAvatar}>
        <RiRobot2Line className="size-3.5" />
      </div>
      <div className={styles.typingBubble}>
        <div className={styles.typingDots}>
          <span className={styles.typingDot} />
          <span className={styles.typingDot} />
          <span className={styles.typingDot} />
        </div>
        <span className={styles.typingText}>Analyzing repository…</span>
      </div>
    </div>
  )
}
