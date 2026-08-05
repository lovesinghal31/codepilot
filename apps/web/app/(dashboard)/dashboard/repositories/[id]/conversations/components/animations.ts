import type { Variants } from "framer-motion"

export const messageVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 4,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: "easeOut",
    },
  },
}

export const scrollButtonVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    y: 8,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: "easeOut",
    },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    y: 8,
    transition: {
      duration: 0.15,
    },
  },
}

export const sourceVariants: Variants = {
  collapsed: {
    height: 0,
    opacity: 0,
    transition: {
      height: { duration: 0.25, ease: "easeInOut" },
      opacity: { duration: 0.15 },
    },
  },
  expanded: {
    height: "auto",
    opacity: 1,
    transition: {
      height: { duration: 0.25, ease: "easeInOut" },
      opacity: { duration: 0.2, delay: 0.1 },
    },
  },
}

export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.15 },
  },
}

export const copyButtonVariants: Variants = {
  idle: { scale: 1 },
  copied: {
    scale: [1, 1.15, 1],
    transition: { duration: 0.3 },
  },
}
