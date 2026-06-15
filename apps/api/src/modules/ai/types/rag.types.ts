export interface AskRepositoryInput {
  repositoryId: string
  message: string
}

export interface RepositoryChatResponse {
  answer: string
  sources: {
    path: string
    symbolName: string | null
    startLine: number
    endLine: number
  }[]
}
