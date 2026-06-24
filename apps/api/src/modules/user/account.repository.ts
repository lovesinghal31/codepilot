import { prisma } from "@repo/db"

export class AccountRepository {
  public findGithubAccountByUserId(userId: string) {
    return prisma.account.findFirst({
      where: {
        userId,
        provider: "GITHUB",
      },
    })
  }
}
