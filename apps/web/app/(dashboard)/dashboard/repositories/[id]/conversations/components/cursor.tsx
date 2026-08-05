"use client"

import styles from "../chat.module.css"

/**
 * Renders an accessibility-hidden cursor element.
 */
export function Cursor() {
  return <span className={styles.cursor} aria-hidden="true" />
}
