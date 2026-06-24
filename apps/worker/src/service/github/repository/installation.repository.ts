import { prisma } from "@repo/db"

export class InstallationRepository {
  public async findByInstallationId(installationId: number) {
    return prisma.githubInstallation.findUnique({
      where: {
        githubInstallationId: BigInt(installationId),
      },
    })
  }
}
