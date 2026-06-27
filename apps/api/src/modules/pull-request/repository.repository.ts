import { prisma } from "@repo/db"

class RepositoryRepository {
  public async findRepositoryById(repositoryId: string) {
    const repository = await prisma.repository.findUnique({
      where: {
        id: repositoryId,
      },
      select: {
        id: true,
        userId: true,
      },
    })
    return repository
  }
}

export const repositoryRepository = new RepositoryRepository()
