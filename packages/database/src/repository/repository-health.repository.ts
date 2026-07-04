import { prisma } from "../client.js"
import type { Prisma } from "../generated/prisma/client.js"

interface UpsertRepositoryHealth {
  repositoryId: string
  score: number
  strengths: Prisma.InputJsonValue
  issues: Prisma.InputJsonValue
  recommendations: Prisma.InputJsonValue
}

class RepositoryHealthRepository {
  public async findByRepositoryId(repositoryId: string) {
    return prisma.repositoryHealth.findUnique({
      where: {
        repositoryId,
      },
    })
  }

  public async upsertRepositoryHealth(data: UpsertRepositoryHealth) {
    return prisma.repositoryHealth.upsert({
      where: {
        repositoryId: data.repositoryId,
      },
      update: {
        score: data.score,
        strengths: data.strengths,
        issues: data.issues,
        recommendations: data.recommendations,
        generatedAt: new Date(),
      },
      create: {
        repositoryId: data.repositoryId,
        score: data.score,
        strengths: data.strengths,
        issues: data.issues,
        recommendations: data.recommendations,
      },
    })
  }
}

export const repositoryHealthRepository = new RepositoryHealthRepository()
