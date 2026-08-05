import type { ConversationStatus, ConversationRole } from "@repo/db"

export interface Source {
  path: string
  symbolName: string | null
  startLine: number
  endLine: number
}
export interface Conversation {
  id: string
  repositoryId: string
  title: string | null
  userId: string
  status: ConversationStatus
  summary: string | null
  createdAt: Date
  updatedAt: Date
  lastMessageAt: Date | null
}

export interface ConversationList {
  items: Conversation[]
  nextCursor: string | null
}

export interface ConversationMessage {
  id: string
  role: ConversationRole
  content: string
  createdAt: Date

  sources: Source[] | null

  retrievalConfidence: number | null

  model: string | null

  promptTokens: number | null
  completionTokens: number | null
  totalTokens: number | null
}

export interface ConversationMessageList {
  items: ConversationMessage[]
  nextCursor: string | null
}
