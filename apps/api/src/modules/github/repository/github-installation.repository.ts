import { prisma, type Prisma } from "@repo/db"

export class GithubInstallationRepository {
  public async findById(id: string) {
    return prisma.githubInstallation.findUnique({
      where: {
        id,
      },
    })
  }

  public async findByInstallationId(installationId: bigint) {
    return prisma.githubInstallation.findUnique({
      where: {
        githubInstallationId: installationId,
      },
    })
  }

  public async findByAccountId(accountId: bigint) {
    return prisma.githubInstallation.findFirst({
      where: {
        accountId,
      },
    })
  }

  public async create(data: Prisma.GithubInstallationCreateInput) {
    return prisma.githubInstallation.create({
      data,
    })
  }

  public async update(id: string, data: Prisma.GithubInstallationUpdateInput) {
    return prisma.githubInstallation.update({
      where: {
        id,
      },
      data,
    })
  }

  public async upsert(
    installationId: bigint,
    data: {
      accountId: bigint
      accountLogin: string
      accountType: string
      userId: string
    }
  ) {
    return prisma.githubInstallation.upsert({
      where: {
        githubInstallationId: installationId,
      },

      create: {
        githubInstallationId: installationId,

        accountId: data.accountId,

        accountLogin: data.accountLogin,

        accountType: data.accountType,

        installedByUserId: data.userId,
      },

      update: {
        accountId: data.accountId,

        accountLogin: data.accountLogin,

        accountType: data.accountType,
      },
    })
  }

  public async delete(installationId: bigint) {
    return prisma.githubInstallation.delete({
      where: {
        githubInstallationId: installationId,
      },
    })
  }
}

export const githubInstallationRepository = new GithubInstallationRepository()
