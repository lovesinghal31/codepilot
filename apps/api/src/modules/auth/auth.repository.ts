import { prisma } from "@repo/db"
import type { Account, OAuthProvider } from "@repo/db"
import { CryptoService } from "@repo/shared/lib/crypto"
import {
  CreateAccountInput,
  UpdateAccountTokensInput,
} from "@/modules/auth/auth.types.js"

export class AuthRepository {
  private readonly cryptoService: CryptoService

  constructor() {
    this.cryptoService = CryptoService.getInstance()
  }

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

  private encryptIfExists(value?: string | null): string | null {
    if (!value) return null
    return this.cryptoService.encrypt(value)
  }

  public async createAccount(data: CreateAccountInput): Promise<Account> {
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
  ): Promise<Account> {
    return prisma.account.update({
      where: {
        id: accountId,
      },
      data: {
        ...(data.accessToken !== undefined && {
          accessTokenEncrypted: this.encryptIfExists(data.accessToken),
        }),

        ...(data.refreshToken !== undefined && {
          refreshTokenEncrypted: this.encryptIfExists(data.refreshToken),
        }),

        ...(data.tokenExpiresAt !== undefined && {
          tokenExpiresAt: data.tokenExpiresAt,
        }),

        ...(data.refreshTokenExpiresAt !== undefined && {
          refreshTokenExpiresAt: data.refreshTokenExpiresAt,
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
}
