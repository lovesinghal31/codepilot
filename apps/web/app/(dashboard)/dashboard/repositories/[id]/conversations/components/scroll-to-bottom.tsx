"use client"

import { AnimatePresence, motion } from "framer-motion"
import { RiArrowDownLine } from "@remixicon/react"
import { scrollButtonVariants } from "./animations"
import styles from "../chat.module.css"

interface ScrollToBottomProps {
  visible: boolean
  onClick: () => void
}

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
