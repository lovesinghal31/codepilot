import { prisma } from "../client.js"
import { OAuthProvider, type Account } from "../generated/prisma/client.js"
import { undefinedToNull } from "../helpers/utils.js"

interface CreateAccountInput {
  userId: string
  provider: OAuthProvider
  providerAccountId: string
  username?: string | null
  accessTokenEncrypted?: string | null
}

interface UpdateAccountTokensInput {
  accessTokenEncrypted?: string | null
}

class AccountRepository {
  public async findAccountByProvider(data: {
    provider: OAuthProvider
    providerAccountId: string
  }) {
    return prisma.account.findUnique({
      where: {
        provider_providerAccountId: {
          provider: data.provider,
          providerAccountId: data.providerAccountId,
        },
      },
      include: {
        user: true,
      },
    })
  }

  public async findAccountByUserId(userId: string): Promise<Account[]> {
    return prisma.account.findMany({
      where: {
        userId,
      },
    })
  }

  public async createAccount(data: CreateAccountInput): Promise<Account> {
    return prisma.account.create({
      data: {
        userId: data.userId,
        provider: data.provider,
        providerAccountId: data.providerAccountId,
        username: undefinedToNull(data.username),
        accessTokenEncrypted: undefinedToNull(data.accessTokenEncrypted),
      },
    })
  }

  public async updateAccountTokens(
    accountId: string,
    data: UpdateAccountTokensInput
  ): Promise<Account> {
    return prisma.account.update({
      where: {
        id: accountId,
      },
      data: {
        ...(data.accessTokenEncrypted !== undefined && {
          accessTokenEncrypted: undefinedToNull(data.accessTokenEncrypted),
        }),
      },
    })
  }

  public async unlinkProvider(accountId: string): Promise<Account> {
    return prisma.account.delete({
      where: {
        id: accountId,
      },
    })
  }

  public findGithubAccountByUserId(userId: string) {
    return prisma.account.findFirst({
      where: {
        userId,
        provider: "GITHUB",
      },
    })
  }

  public findAccountByProviderAccountId(accountId: string) {
    return prisma.account.findFirst({
      where: {
        providerAccountId: accountId,
      },
      select: {
        userId: true,
      }
    })
  }
}

export const accountRepository = new AccountRepository()
