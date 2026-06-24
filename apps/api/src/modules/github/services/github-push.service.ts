import { queueModule } from "@/queue/queue.module.js"
import { PushEvent } from "@repo/shared/types/domain/github/github-events.types"
import { logger } from "@repo/shared/logger/index"
import { RepositoryRepository } from "../repository/repository.repository.js"

type FileState = "ADDED" | "MODIFIED" | "REMOVED"
export class GithubPushService {
  private readonly repositoryRepository = new RepositoryRepository()

  async handle(payload: PushEvent): Promise<void> {
    logger.info(
      {
        repository: payload.repository.full_name,
        ref: payload.ref,
        pusher: payload.pusher.name,
        after: payload.after,
      },
      "Received GitHub push event"
    )

    const installationId = payload.installation?.id
    if (!installationId) {
      logger.warn(
        {
          githubRepoId: payload.repository.id,
        },
        "Installation ID is missing"
      )
      return
    }

    if (
      payload.deleted ||
      payload.after === "0000000000000000000000000000000000000000"
    ) {
      logger.info(
        {
          repository: payload.repository.full_name,
        },
        "Ignoring branch deletion push"
      )
      return
    }

    const repository = await this.repositoryRepository.findByGithubRepoId(
      BigInt(payload.repository.id)
    )
    if (!repository) {
      logger.warn(
        {
          githubRepoId: payload.repository.id,
        },
        "Repository not found"
      )
      return
    }

    const branch = payload.ref.replace("refs/heads/", "")
    if (branch !== repository.defaultBranch) {
      logger.debug(
        {
          repository: repository.fullName,
          branch,
          defaultBranch: repository.defaultBranch,
        },
        " Ignoring push to non-default branch"
      )
      return
    }

    const addedFiles = new Set<string>()
    const modifiedFiles = new Set<string>()
    const removedFiles = new Set<string>()

    for (const commit of payload.commits) {
      for (const file of commit.added) {
        if (removedFiles.has(file)) {
          removedFiles.delete(file)
          modifiedFiles.add(file)
          continue
        }
        addedFiles.add(file)
      }

      for (const file of commit.modified) {
        if (addedFiles.has(file)) {
          continue
        }
        modifiedFiles.add(file)
      }

      for (const file of commit.removed) {
        if (addedFiles.has(file)) {
          addedFiles.delete(file)
          continue
        }

        modifiedFiles.delete(file)
        removedFiles.add(file)
      }
    }

    const totalChanges =
      addedFiles.size + modifiedFiles.size + removedFiles.size

    if (totalChanges === 0) {
      logger.info(
        {
          repository: repository.fullName,
        },
        "No effective file changes after normalization"
      )
      return
    }

    await this.repositoryRepository.updateLastSyncedAt(repository.id)

    logger.debug(
      {
        addedFilePaths: Array.from(addedFiles),
        modifiedFilePaths: Array.from(modifiedFiles),
        removedFilePaths: Array.from(removedFiles),
      },
      "Normalized file changes"
    )

    await queueModule.githubRepositoryProducer.incrementalIngest({
      installationId,
      githubRepoId: payload.repository.id,
      owner: payload.repository.owner.login,
      name: payload.repository.name,
      beforeCommitSha: payload.before,
      afterCommitSha: payload.after,
      addedFilePaths: Array.from(addedFiles),
      modifiedFilePaths: Array.from(modifiedFiles),
      removedFilePaths: Array.from(removedFiles),
    })

    logger.info(
      {
        repository: repository.fullName,
        added: Array.from(addedFiles).length,
        modified: Array.from(modifiedFiles).length,
        removed: Array.from(removedFiles).length,
        afterCommitSha: payload.after,
      },
      "Queued incremental ingest job for repository"
    )
  }
}
