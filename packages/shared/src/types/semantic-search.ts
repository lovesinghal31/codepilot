import type { ChunkType } from "@repo/db"

export interface SemanticSearchResult {
  chunkId: string
  path: string
  content: string
  startLine: number
  endLine: number
  type: ChunkType
  score: number
}

export interface SemanticSearchResponse {
  query: string
  results: SemanticSearchResult[]
}
