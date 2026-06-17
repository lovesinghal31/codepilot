"use client"

import hljs from "highlight.js"
import { getLanguageFromPath } from "../_lib/utils"

export function HighlightedCode({ code, filePath }: { code: string; filePath: string }) {
  const language = getLanguageFromPath(filePath)
  let highlighted: string
  try {
    if (language) {
      highlighted = hljs.highlight(code, { language }).value
    } else {
      highlighted = hljs.highlightAuto(code).value
    }
  } catch {
    highlighted = code
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
  }
  return (
    <code
      dangerouslySetInnerHTML={{ __html: highlighted }}
    />
  )
}
