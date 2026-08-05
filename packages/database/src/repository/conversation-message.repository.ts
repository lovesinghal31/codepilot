import { prisma } from "../client.js"
import {
  ConversationRole,
  Prisma,
  type RepositoryConversationMessage,
} from "../generated/prisma/client.js"

interface Source {
  path: string
  symbolName: string | null
  startLine: number
  endLine: number
}

interface AppendMessageInput {
  conversationId: string
  role: ConversationRole
  content: string
  sources?: Source[]
  retrievalConfidence?: number | null
  model?: string | null
  promptTokens?: number | null
  completionTokens?: number | null
  totalTokens?: number | null
}

interface ListMessagesInput {
  conversationId: string
  cursor?: string
  limit: number
}

class ConversationMessageRepository {
  public async appendMessage(
    data: AppendMessageInput
  ): Promise<RepositoryConversationMessage> {
    return prisma.$transaction(async (tx) => {
      const createData: Prisma.RepositoryConversationMessageCreateInput = {
        conversation: {
          connect: {
            id: data.conversationId,
          },
        },
        role: data.role,
        content: data.content,
        ...(data.sources !== undefined && {
          sources: this.toJsonSources(data.sources),
        }),
        ...(data.retrievalConfidence !== undefined && {
          retrievalConfidence: data.retrievalConfidence,
        }),
        ...(data.model !== undefined && {
          model: data.model,
        }),
        ...(data.promptTokens !== undefined && {
          promptTokens: data.promptTokens,
        }),
        ...(data.completionTokens !== undefined && {
          completionTokens: data.completionTokens,
        }),
        ...(data.totalTokens !== undefined && {
          totalTokens: data.totalTokens,
        }),
      }

      const message = await tx.repositoryConversationMessage.create({
        data: createData,
      })

      await tx.repositoryConversation.update({
        where: {
          id: data.conversationId,
        },
        data: {
          lastMessageAt: new Date(),
        },
      })

      return message
    })
  }

  public async listMessages(data: ListMessagesInput) {
    const args: Prisma.RepositoryConversationMessageFindManyArgs = {
      where: {
        conversationId: data.conversationId,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: data.limit + 1,
      select: {
        id: true,
        role: true,
        content: true,
        sources: true,
        retrievalConfidence: true,
        model: true,
        promptTokens: true,
        completionTokens: true,
        totalTokens: true,
        createdAt: true,
      },
    }

    if (data.cursor) {
      args.cursor = {
        id: data.cursor,
      }

      args.skip = 1
    }

    const messages = await prisma.repositoryConversationMessage.findMany(args)

    const hasNextPage = messages.length > data.limit

    if (hasNextPage) {
      messages.pop()
    }

    const items = messages.map((message) => ({
      id: message.id,
      role: message.role,
      content: message.content,
      sources: message.sources as Source[] | null,
      retrievalConfidence: message.retrievalConfidence,
      model: message.model,
      promptTokens: message.promptTokens,
      completionTokens: message.completionTokens,
      totalTokens: message.totalTokens,
      createdAt: message.createdAt,
    }))

    return {
      items,
      nextCursor: hasNextPage ? (items.at(-1)?.id ?? null) : null,
    }
  }

  public async getRecentMessages(conversationId: string, limit: number) {
    const messages = await prisma.repositoryConversationMessage.findMany({
      where: {
        conversationId,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: limit,
      select: {
        role: true,
        content: true,
      },
    })

    return messages.reverse()
  }

  public async countMessages(conversationId: string): Promise<number> {
    return prisma.repositoryConversationMessage.count({
      where: {
        conversationId,
      },
    })
  }

  public async deleteMessages(
    conversationId: string
  ): Promise<Prisma.BatchPayload> {
    return prisma.repositoryConversationMessage.deleteMany({
      where: {
        conversationId,
      },
    })
  }

  private toJsonSources(sources: Source[]): Prisma.InputJsonValue {
    return sources.map((source) => ({
      path: source.path,
      symbolName: source.symbolName,
      startLine: source.startLine,
      endLine: source.endLine,
    })) as Prisma.JsonArray
  }
}

export const conversationMessageRepository = new ConversationMessageRepository()
