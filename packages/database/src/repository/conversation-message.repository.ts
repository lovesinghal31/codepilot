import { prisma } from "../client.js"
import {
  ConversationRole,
  Prisma,
  type RepositoryConversationMessage,
} from "../generated/prisma/client.js"

interface AppendMessageInput {
  conversationId: string
  role: ConversationRole
  content: string
  sources?: Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput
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
          sources: data.sources,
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
        createdAt: "asc",
      },
      take: data.limit,
      select: {
        id: true,
        role: true,
        content: true,
        sources: true,
        retrievalConfidence: true,
        model: true,
        createdAt: true,
      },
    }

    if (data.cursor) {
      args.cursor = {
        id: data.cursor,
      }

      args.skip = 1
    }

    return prisma.repositoryConversationMessage.findMany(args)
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
}

export const conversationMessageRepository = new ConversationMessageRepository()
