import { prisma } from "../client.js"

class GithubInstallationRepository {
  public async findByGithubInstallationId(githubInstallationId: bigint) {
    return prisma.githubInstallation.findUnique({
      where: {
        githubInstallationId: githubInstallationId,
      },
    })
  }

  public async upsert(
    githubInstallationId: bigint,
    data: {
      accountId: number
      accountType: string
      accountLogin: string
      userId: string
    }
  ) {
    return prisma.githubInstallation.upsert({
      where: {
        githubInstallationId: githubInstallationId,
      },
      create: {
        githubInstallationId: githubInstallationId,
        accountId: data.accountId,
        accountType: data.accountType,
        accountLogin: data.accountLogin,
        installedByUserId: data.userId,
      },
      update: {
        accountType: data.accountType,
        suspendedAt: null,
      },
    })
  }

  public async suspend(githubInstallationId: bigint) {
    return prisma.githubInstallation.update({
      where: {
        githubInstallationId,
      },
      data: {
        suspendedAt: new Date(),
      },
    })
  }

  public async unsuspend(githubInstallationId: bigint) {
    return prisma.githubInstallation.update({
      where: {
        githubInstallationId,
      },
      data: {
        suspendedAt: null,
      },
    })
  }

  public async delete(githubInstallationId: bigint) {
    return prisma.githubInstallation.delete({
      where: {
        githubInstallationId,
      },
    })
  }
}

export const githubInstallationRepository = new GithubInstallationRepository()
