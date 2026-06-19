import type { Request, Response, NextFunction } from "express"
import { prisma } from "@repo/db"
import { queueModule } from "@/queue/queue.module.js"
import { ApiResponse } from "@repo/shared/types/ApiResponse"
import { ApiError } from "@repo/shared/types/ApiError"
import { githubRepositoryProvider } from "../repository/providers/github-repository.provider.js"
import { GithubRepository } from "@repo/shared/schemas/github"
import { aiModule } from "../ai/ai.module.js"
import type { RetrievalResult } from "@repo/shared/types/domain/ai/retrieval.types"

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
          githubRepoId: BigInt(Date.now()), // Using timestamp as a mock GitHub repo ID
          name: `Test Repo ${Date.now()}`,
          fullName: `lovesinghal31/Mini-JS-Projects-${Date.now()}`,
          owner: "lovesinghal31",
          description: "This is a test repository",
          url: "https://github.com/lovesinghal31/Mini-JS-Projects",
          cloneUrl: "https://github.com/lovesinghal31/Mini-JS-Projects.git",
          defaultBranch: "main",
          visibility: "PRIVATE",
          isPrivate: true,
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

  async getGithubRepositories(
    request: Request,
    response: Response,
    next: NextFunction
  ) {
    try {
      if (!request.user?.id) {
        throw new ApiError(401, "User not authenticated")
      }
      const repos = await githubRepositoryProvider.getRepositories(
        request.user?.id
      )
      return response
        .status(200)
        .json(
          new ApiResponse<GithubRepository[]>(
            true,
            "Repositories fetched successfully",
            repos
          )
        )
    } catch (error) {
      next(error)
    }
  }

  async getGithubRepository(
    request: Request<{ githubRepoId: string }>,
    response: Response,
    next: NextFunction
  ) {
    try {
      if (!request.user?.id) {
        throw new ApiError(401, "User not authenticated")
      }
      const repo = await githubRepositoryProvider.getRepository(
        request.user?.id,
        Number(request.params.githubRepoId)
      )
      return response
        .status(200)
        .json(
          new ApiResponse<GithubRepository>(
            true,
            "Repository fetched successfully",
            repo
          )
        )
    } catch (error) {
      next(error)
    }
  }

  async chatServiceTest(
    request: Request,
    response: Response,
    next: NextFunction
  ) {
    try {
      const responseAns = await aiModule.chatService.generate(
        "Explain JWT authentication"
      )
      return response
        .status(200)
        .json(
          new ApiResponse<string>(
            true,
            "Chat service test successful",
            responseAns
          )
        )
    } catch (error) {
      next(error)
    }
  }

  async retrievalServiceTest(
    request: Request,
    response: Response,
    next: NextFunction
  ) {
    try {
      const result = await aiModule.retrievalService.retrieveContext({
        repositoryId: "3b9dbf0d-34a8-4d35-850f-a71f48bb4bbe",
        query: "Explain auth arhitecture",
      })
      return response
        .status(200)
        .json(
          new ApiResponse<RetrievalResult>(
            true,
            "Retrieval service test successful",
            result
          )
        )
    } catch (error) {
      next(error)
    }
  }
}
