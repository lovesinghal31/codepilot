export interface RetrievedChunk {
  id: string
  path: string
  symbolName: string | null
  type: string
  content: string
  startLine: number
  endLine: number
  score: number
}

export interface RetrieveContextInput {
  repositoryId: string
  query: string
}

export interface RetrievalResult {
  chunks: RetrievedChunk[]
  context: string
  confidence: number
}
