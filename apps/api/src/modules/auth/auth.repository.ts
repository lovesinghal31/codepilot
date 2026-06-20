import { prisma } from "@repo/db"
import type {
  DbAccount,
  DbOAuthProvider,
} from "@repo/shared/types/database/account"
import { CryptoService } from "@repo/shared/lib/crypto"
import {
  CreateAccountInput,
  UpdateAccountTokensInput,
} from "@repo/shared/types/domain/auth/auth.types"

export class AuthRepository {
  private readonly cryptoService: CryptoService

  constructor() {
    this.cryptoService = CryptoService.getInstance()
  }

  public async findAccountByProvider(data: {
    provider: DbOAuthProvider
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

  public async findAccountByUserId(userId: string): Promise<DbAccount[]> {
    return prisma.account.findMany({
      where: {
        userId,
      },
    })
  }

  private encryptIfExists(value?: string | null): string | null {
    if (!value) return null
    return this.cryptoService.encrypt(value)
  }

  public async createAccount(data: CreateAccountInput): Promise<DbAccount> {
    return prisma.account.create({
      data: {
        userId: data.userId,
        provider: data.provider,
        providerAccountId: data.providerAccountId,
        username: data.username,

        accessTokenEncrypted: this.encryptIfExists(data.accessToken),
      },
    })
  }

  public async updateAccountTokens(
    accountId: string,
    data: UpdateAccountTokensInput
  ): Promise<DbAccount> {
    return prisma.account.update({
      where: {
        id: accountId,
      },
      data: {
        ...(data.accessToken !== undefined && {
          accessTokenEncrypted: this.encryptIfExists(data.accessToken),
        }),
      },
    })
  }

  public async unlinkProvider(accountId: string): Promise<DbAccount> {
    return prisma.account.delete({
      where: {
        id: accountId,
      },
    })
  }
}
