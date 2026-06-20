import type { ChunkType } from "@repo/db"

export interface ParsedChunk {
  path: string
  chunkIndex: number
  type: ChunkType
  symbolName?: string
  content: string
  hash: string
  startLine: number
  endLine: number
  tokenCount?: number
  metadata?: Record<string, unknown>
}
