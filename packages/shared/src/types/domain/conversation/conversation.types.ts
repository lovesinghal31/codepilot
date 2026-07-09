import type { ConversationStatus, ConversationRole } from "@repo/db"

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

  sources?: {
    path: string
    symbolName: string | null
    startLine: number
    endLine: number
  }[]

  retrievalConfidence?: number | null

  model?: string | null
}

export interface ConversationMessages {
  items: ConversationMessage[]
  nextCursor: string | null
}
