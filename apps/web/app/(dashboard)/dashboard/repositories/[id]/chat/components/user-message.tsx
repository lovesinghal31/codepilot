"use client"

import { memo } from "react"
import { motion } from "framer-motion"
import { messageVariants } from "./animations"
import styles from "../chat.module.css"

interface UserMessageProps {
  content: string
}

export const UserMessage = memo(function UserMessage({
  content,
}: UserMessageProps) {
  return (
    <motion.div
      className={styles.userMessage}
      variants={messageVariants}
      initial="hidden"
      animate="visible"
    >
      <div className={styles.userBubble}>
        <p className={styles.userText}>{content}</p>
      </div>
    </motion.div>
  )
})
