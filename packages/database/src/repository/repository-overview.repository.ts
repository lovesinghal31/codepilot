import { prisma } from "../client.js"
import type { Prisma } from "../generated/prisma/client.js"

interface UpsertRepositoryOverview {
  repositoryId: string
  summary: string
  architecture: string
  techStack: Prisma.InputJsonValue
  mainModules: Prisma.InputJsonValue
  patterns: Prisma.InputJsonValue
  entryPoints: Prisma.InputJsonValue
}

class RepositoryOverviewRepository {
  public async findByRepositoryId(repositoryId: string) {
    return prisma.repositoryOverview.findUnique({
      where: {
        repositoryId,
      },
    })
  }

  public async upsertRepositoryOverview(data: UpsertRepositoryOverview) {
    return prisma.repositoryOverview.upsert({
      where: {
        repositoryId: data.repositoryId,
      },
      update: {
        summary: data.summary,
        architecture: data.architecture,
        techStack: data.techStack,
        mainModules: data.mainModules,
        patterns: data.patterns,
        entryPoints: data.entryPoints,
        generatedAt: new Date(),
      },
      create: {
        repositoryId: data.repositoryId,
        summary: data.summary,
        architecture: data.architecture,
        techStack: data.techStack,
        mainModules: data.mainModules,
        patterns: data.patterns,
        entryPoints: data.entryPoints,
      },
    })
  }
}

export const repositoryOverviewRepository = new RepositoryOverviewRepository()
