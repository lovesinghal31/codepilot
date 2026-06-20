import type { DbUser } from "@repo/shared/types/database/user"
import { OAuthProvider } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { GithubProvider } from "@/modules/auth/providers/github.provider.js"
import { UserRepository } from "@/modules/user/user.repository.js"
import { AuthRepository } from "@/modules/auth/auth.repository.js"
import { CryptoService } from "@repo/shared/lib/crypto"
import { queueModule } from "@/queue/queue.module.js"
import { OauthStateService } from "@/modules/auth/services/oauth-state.service.js"

export class OAuthService {
  private readonly githubProvider: GithubProvider
  private readonly userRepository: UserRepository
  private readonly authRepository: AuthRepository
  private readonly cryptoService = CryptoService.getInstance()
  private readonly oauthStateService: OauthStateService

  constructor() {
    this.githubProvider = new GithubProvider()
    this.userRepository = new UserRepository()
    this.authRepository = new AuthRepository()
    this.oauthStateService = new OauthStateService()
  }

  public async loginWithGithub(): Promise<string> {
    const state = await this.oauthStateService.createState()
    return this.githubProvider.getAuthorizationUrl(state)
  }

  public async handleGithubCallback(
    code: string,
    state: string
  ): Promise<DbUser> {
    try {
      await this.oauthStateService.validateState(state)
      const accessToken = await this.githubProvider.exchangeCodeForToken(code)
      const githubUser = await this.githubProvider.getGithubUser(accessToken)
      const user = await this.findOrCreateUser({
        providerAccountId: githubUser.id.toString(),
        username: githubUser.login,
        email: githubUser.email,
        displayName: githubUser.name,
        avatarUrl: githubUser.avatar_url,
        accessToken: accessToken,
      })
      return user
    } catch (error) {
      logger.error(error, "Error handling GitHub OAuth callback")
      throw error
    }
  }

  private async findOrCreateUser(data: {
    providerAccountId: string
    username: string
    email: string | null
    displayName: string | null
    avatarUrl: string | null
    accessToken: string
  }): Promise<DbUser> {
    const existingAccount = await this.authRepository.findAccountByProvider({
      provider: OAuthProvider.GITHUB,
      providerAccountId: data.providerAccountId,
    })
    // Existing OAuth account
    if (existingAccount) {
      logger.info(
        { userId: existingAccount.userId },
        "Existing GitHub account found, logging in userId=%s"
      )
      return existingAccount.user
    }
    // Existing user by email, link Github account
    let existingUser: DbUser | null = null
    if (data.email) {
      existingUser = await this.userRepository.findByEmail(data.email)
    }
    if (existingUser) {
      await this.authRepository.createAccount({
        userId: existingUser.id,
        provider: OAuthProvider.GITHUB,
        providerAccountId: data.providerAccountId,
        username: data.username,
        accessToken: data.accessToken,
      })
      logger.info({ userId: existingUser.id }, "GitHub account linked: userId")
      return existingUser
    }
    // Create new user
    const createdUser = await this.userRepository.create({
      email: data.email,
      username: await this.generateUniqueUsername(data.username),
      displayName: data.displayName,
      avatarUrl: data.avatarUrl,
      verified: true,
    })
    await this.authRepository.createAccount({
      userId: createdUser.id,
      provider: OAuthProvider.GITHUB,
      providerAccountId: data.providerAccountId,
      username: createdUser.username,
      accessToken: data.accessToken,
    })
    logger.info(
      { userId: createdUser.id },
      "New user created and GitHub account linked: userId"
    )
    if (createdUser.email && createdUser.displayName) {
      await queueModule.emailProducer.sendWelcomeEmail({
        to: createdUser.email,
        name: createdUser.displayName,
      })
    }
    return createdUser
  }

  private async generateUniqueUsername(username: string): Promise<string> {
    const normalizedUsername = username.toLowerCase()
    const existingUser =
      await this.userRepository.findByUsername(normalizedUsername)
    if (!existingUser) {
      return normalizedUsername
    }
    const suffix = this.cryptoService.generateRandomInt(1000, 9999)
    return `${normalizedUsername}_${suffix}`
  }
}
