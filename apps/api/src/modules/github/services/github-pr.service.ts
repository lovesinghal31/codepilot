import type { PullRequestEvent } from "@repo/shared/types/domain/github/github-events.types"
import { pullRequestRepository } from "@repo/db/repository/pull-request.repository"
import { repositoryRepository } from "@repo/db/repository/repository.repository"
import { logger } from "@repo/shared/logger/index"
import { queueModule } from "@/queue/queue.module.js"

export class GithubPrService {
  private readonly pullRequestRepository = pullRequestRepository
  private readonly repositoryRepository = repositoryRepository

  public async handle(payload: PullRequestEvent): Promise<void> {
    switch (payload.action) {
      case "opened":
        await this.handleOpened(payload)
        break
      case "closed":
        await this.handleClosed(payload)
        break
      default:
        logger.debug(
          {
            action: payload.action,
          },
          "Unhandled pull request action"
        )
    }
  }

  private async handleOpened(payload: PullRequestEvent): Promise<void> {
    const repository = await this.repositoryRepository.findByGithubRepoId(
      BigInt(payload.repository.id)
    )
    if (!repository) {
      logger.warn(
        {
          githubRepoId: payload.repository.id,
        },
        "Repository not found for GitHub repository ID"
      )
      return
    }

    const installationId = payload.installation?.id
    if (!installationId) {
      logger.warn(
        {
          repositoryId: repository.id,
        },
        "Installation ID not found in payload"
      )
      return
    }

    const pullRequest = await this.pullRequestRepository.upsert(repository.id, {
      githubPrId: BigInt(payload.pull_request.id),
      githubPrNumber: payload.pull_request.number,
      title: payload.pull_request.title,
      description: payload.pull_request.body,
      state: payload.pull_request.state,
      authorLogin: payload.pull_request.user.login,
      sourceBranch: payload.pull_request.head.ref,
      targetBranch: payload.pull_request.base.ref,
      openedAt: new Date(payload.pull_request.created_at),
      closedAt: null,
      mergedAt: null,
    })
    await queueModule.githubPullRequestProducer.review({
      installationId,
      pullRequestId: pullRequest.id,
      owner: payload.repository.owner.login,
      repo: payload.repository.name,
      pullNumber: payload.pull_request.number,
    })
    logger.info(
      {
        pullRequestId: pullRequest.id,
        githubPrNumber: payload.pull_request.number,
      },
      "Pull request created and review job enqueued"
    )
  }

  private async handleClosed(payload: PullRequestEvent): Promise<void> {
    const repository = await this.repositoryRepository.findByGithubRepoId(
      BigInt(payload.repository.id)
    )
    if (!repository) {
      return
    }

    const pullRequest =
      await this.pullRequestRepository.findByRepositoryIdAndGithubPrNumber(
        repository.id,
        payload.pull_request.number
      )
    if (!pullRequest) {
      return
    }

    await this.pullRequestRepository.markClosed(
      pullRequest.id,
      payload.pull_request.merged_at
        ? new Date(payload.pull_request.merged_at)
        : null,
      payload.pull_request.closed_at
        ? new Date(payload.pull_request.closed_at)
        : null
    )
    logger.info(
      {
        pullRequestId: pullRequest.id,
        githubPrNumber: payload.pull_request.number,
      },
      "Pull request closed"
    )
  }
}
