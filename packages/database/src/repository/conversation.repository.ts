import { prisma } from "../client.js"
import {
  ConversationStatus,
  Prisma,
  type RepositoryConversation,
} from "../generated/prisma/client.js"
import { undefinedToNull } from "../helpers/utils.js"

interface CreateConversationInput {
  repositoryId: string
  userId: string
  title?: string | null
}

interface UpdateConversationInput {
  title?: string | null
  status?: ConversationStatus
  summary?: string | null
  lastMessageAt?: Date
}

interface ListConversationInput {
  repositoryId: string
  userId: string
  cursor?: string
  limit: number
}

class ConversationRepository {
  public async createConversation(
    data: CreateConversationInput
  ): Promise<RepositoryConversation> {
    return prisma.repositoryConversation.create({
      data: {
        repositoryId: data.repositoryId,
        userId: data.userId,
        title: undefinedToNull(data.title),
      },
    })
  }

  public async findOwnedConversation(
    conversationId: string,
    repositoryId: string,
    userId: string
  ) {
    return prisma.repositoryConversation.findFirst({
      where: {
        id: conversationId,
        repositoryId,
        userId,
      },
      select: {
        id: true,
        repositoryId: true,
        userId: true,
        title: true,
        status: true,
        summary: true,
        createdAt: true,
        updatedAt: true,
        lastMessageAt: true,
      },
    })
  }

  public async listConversations(data: ListConversationInput) {
    const args: Prisma.RepositoryConversationFindManyArgs = {
      where: {
        repositoryId: data.repositoryId,
        userId: data.userId,
        status: ConversationStatus.ACTIVE,
      },
      orderBy: [
        {
          lastMessageAt: "desc",
        },
        {
          updatedAt: "desc",
        },
      ],
      take: data.limit,
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        lastMessageAt: true,
      },
    }

    if (data.cursor) {
      args.cursor = {
        id: data.cursor,
      }
      args.skip = 1
    }

    return prisma.repositoryConversation.findMany(args)
  }

  public async updateConversation(
    conversationId: string,
    data: UpdateConversationInput
  ): Promise<RepositoryConversation> {
    return prisma.repositoryConversation.update({
      where: {
        id: conversationId,
      },
      data: {
        ...(data.title !== undefined && {
          title: undefinedToNull(data.title),
        }),

        ...(data.status !== undefined && {
          status: data.status,
        }),

        ...(data.summary !== undefined && {
          summary: undefinedToNull(data.summary),
        }),

        ...(data.lastMessageAt !== undefined && {
          lastMessageAt: data.lastMessageAt,
        }),
      },
    })
  }

  public async deleteConversation(
    conversationId: string
  ): Promise<RepositoryConversation> {
    return prisma.repositoryConversation.delete({
      where: {
        id: conversationId,
      },
    })
  }

  public async findOwnedRepository(repositoryId: string, userId: string) {
    return prisma.repository.findFirst({
      where: {
        id: repositoryId,
        userId,
      },
      select: {
        id: true,
      },
    })
  }

  public async countConversations(
    repositoryId: string,
    userId: string
  ): Promise<number> {
    return prisma.repositoryConversation.count({
      where: {
        repositoryId,
        userId,
        status: ConversationStatus.ACTIVE,
      },
    })
  }
}

export const conversationRepository = new ConversationRepository()
