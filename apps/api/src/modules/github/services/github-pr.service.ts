import type { PullRequestEvent } from "@repo/shared/types/domain/github/github-events.types"
import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { queueModule } from "@/queue/queue.module.js"

export class GithubPrService {
  public async handle(payload: PullRequestEvent): Promise<void> {
    logger.info(
      {
        action: payload.action,
        pullRequestNumber: payload.pull_request.number,
        repository: payload.repository.full_name,
      },
      "Received pull request webhook"
    )
    if (!this.shouldProcess(payload.action)) {
      return
    }
    const repository = await prisma.repository.findFirst({
      where: {
        githubRepoId: BigInt(payload.repository.id),
      },
      select: {
        id: true,
        githubRepoId: true,
      },
    })
    if (!repository) {
      logger.warn(
        {
          githubRepoId: payload.repository.id,
          fullName: payload.repository.full_name,
        },
        "Repository not found for PR webhook"
      )
      return
    }

    const installationId = payload.installation?.id
    if (!installationId) {
      logger.error(
        {
          action: payload.action,
          pullRequest: payload.pull_request.number,
          repository: payload.repository.full_name,
        },
        "Missing installation id in PR webhook"
      )
      return
    }

    const pullRequest = await prisma.pullRequest.upsert({
      where: {
        repositoryId_githubPrNumber: {
          repositoryId: repository.id,
          githubPrNumber: payload.pull_request.number,
        },
      },
      create: {
        repositoryId: repository.id,
        githubPrId: BigInt(payload.pull_request.id),
        githubPrNumber: payload.pull_request.number,
        title: payload.pull_request.title,
        description: payload.pull_request.body,
        state: payload.pull_request.state,
        authorLogin: payload.pull_request.user.login,
        sourceBranch: payload.pull_request.head.ref,
        targetBranch: payload.pull_request.base.ref,
        openedAt: new Date(payload.pull_request.created_at),
        closedAt: payload.pull_request.closed_at
          ? new Date(payload.pull_request.closed_at)
          : null,
        mergedAt: payload.pull_request.merged_at
          ? new Date(payload.pull_request.merged_at)
          : null,
      },
      update: {
        title: payload.pull_request.title,
        description: payload.pull_request.body,
        state: payload.pull_request.state,
        sourceBranch: payload.pull_request.head.ref,
        targetBranch: payload.pull_request.base.ref,
        closedAt: payload.pull_request.closed_at
          ? new Date(payload.pull_request.closed_at)
          : null,
        mergedAt: payload.pull_request.merged_at
          ? new Date(payload.pull_request.merged_at)
          : null,
      },
    })

    await prisma.pullRequestFile.deleteMany({
      where: {
        pullRequestId: pullRequest.id,
      },
    })

    logger.info(
      {
        pullRequestId: pullRequest.id,
        githubPrNumber: payload.pull_request.number,
        action: payload.action,
      },
      "Pull request synchronized"
    )

    await queueModule.githubPullRequestProducer.review({
      installationId,
      repositoryId: repository.id,
      pullRequestId: pullRequest.id,
    })

    logger.info(
      {
        pullRequestId: pullRequest.id,
        githubPrNumber: payload.pull_request.number,
      },
      "PR review queued"
    )
  }

  private shouldProcess(action: string): boolean {
    return ["opened", "synchronize", "reopened"].includes(action)
  }
}
