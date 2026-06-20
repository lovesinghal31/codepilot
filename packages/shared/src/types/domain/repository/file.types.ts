import type { FileLanguage } from "@repo/db"

export interface ParsedFile {
  path: string
  extension: string
  language: FileLanguage
  content: string
  hash: string
  size: number
  lineCount: number
}
