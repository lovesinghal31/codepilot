import type { Request, Response, NextFunction } from "express"
import { prisma } from "@repo/db"
import { queueModule } from "@/queue/queue.module.js"
import { ApiResponse } from "@repo/shared/types/ApiResponse"
import { ApiError } from "@repo/shared/types/ApiError"

export class TestController {
  async createRepositoryJob(
    request: Request,
    response: Response,
    next: NextFunction
  ) {
    try {
      const user = await prisma.user.findFirst({
        select: {
          id: true,
        },
      })
      if (!user) {
        throw new ApiError(404, "User not found")
      }
      const repository = await prisma.repository.create({
        data: {
          userId: user.id,
          githubRepoId: `test-repo-${Date.now()}`,
          name: `Test Repo ${Date.now()}`,
          fullName: `test-user/test-repo-${Date.now()}`,
          owner: "test-user",
          description: "This is a test repository",
          url: "https://github.com/test-user/test-repo",
          cloneUrl: "https://github.com/test-user/test-repo.git",
          defaultBranch: "main",
          visibility: "PUBLIC",
          isPrivate: false,
          status: "PENDING",
        },
        select: {
          id: true,
          defaultBranch: true,
        },
      })
      const ingestion = await prisma.repositoryIngestion.create({
        data: {
          repositoryId: repository.id,
          branch: repository.defaultBranch,
          status: "QUEUED",
        },
      })
      await queueModule.repositoryProducer.ingestRepository({
        repositoryId: repository.id,
        ingestionId: ingestion.id,
      })
      return response
        .status(200)
        .json(
          new ApiResponse<{ repositoryId: string; ingestionId: string }>(
            true,
            "Repository job created successfully",
            { repositoryId: repository.id, ingestionId: ingestion.id }
          )
        )
    } catch (error) {
      next(error)
    }
  }
}
