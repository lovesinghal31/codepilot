import {
  prisma,
  RepositoryProvider,
  RepositoryVisibility,
  type Repository,
} from "@repo/db"

export interface UpsertGithubRepositoryInput {
  githubRepoId: bigint
  userId: string
  githubInstallationId: string
  name: string
  fullName: string
  owner: string
  description: string | null
  url: string
  cloneUrl: string
  defaultBranch: string
  isPrivate: boolean
}

export class RepositoryRepository {
  public async upsertGithubRepository(
    input: UpsertGithubRepositoryInput
  ): Promise<Repository> {
    return prisma.repository.upsert({
      where: {
        githubRepoId: input.githubRepoId,
      },

      update: {
        name: input.name,
        fullName: input.fullName,
        description: input.description,
        url: input.url,
        cloneUrl: input.cloneUrl,
        defaultBranch: input.defaultBranch,
        lastSyncedAt: new Date(),
      },

      create: {
        githubRepoId: input.githubRepoId,
        userId: input.userId,
        githubInstallationId: input.githubInstallationId,
        provider: RepositoryProvider.GITHUB,
        name: input.name,
        fullName: input.fullName,
        owner: input.owner,
        description: input.description,
        url: input.url,
        cloneUrl: input.cloneUrl,
        defaultBranch: input.defaultBranch,
        visibility: input.isPrivate
          ? RepositoryVisibility.PRIVATE
          : RepositoryVisibility.PUBLIC,
        isPrivate: input.isPrivate,
      },
    })
  }
}
