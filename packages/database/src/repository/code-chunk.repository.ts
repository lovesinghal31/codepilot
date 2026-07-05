import { prisma } from "../client.js"

class CodeChunkRepository {
  public async findByRepositoryId(repositoryId: string) {
    return prisma.codeChunk.findMany({
      where: {
        repositoryId,
      },
      select: {
        id: true,
        content: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    })
  }

  public async findByIds(chunkIds: string[]) {
    return prisma.codeChunk.findMany({
      where: {
        id: {
          in: chunkIds,
        },
      },
      select: {
        id: true,
        content: true,
      },
    })
  }
}

export const codeChunkRepository = new CodeChunkRepository()
