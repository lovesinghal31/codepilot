"use client"

import { AnimatePresence, motion } from "framer-motion"
import { RiArrowDownLine } from "@remixicon/react"
import { scrollButtonVariants } from "./animations"
import styles from "../chat.module.css"

interface ScrollToBottomProps {
  visible: boolean
  onClick: () => void
}

/**
 * Renders an animated button for scrolling to the bottom of the conversation.
 *
 * @param visible - Whether the scroll-to-bottom button should be displayed
 * @param onClick - Callback invoked when the button is clicked
 */
export function ScrollToBottom({ visible, onClick }: ScrollToBottomProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          className={styles.scrollToBottom}
          onClick={onClick}
          variants={scrollButtonVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          title="Scroll to bottom"
        >
          <RiArrowDownLine className="size-4" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
