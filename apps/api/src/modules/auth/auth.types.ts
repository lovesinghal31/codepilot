import { OAuthProvider } from "@repo/db"

export interface GithubOAuthUser {
  providerAccountId: string
  email: string | null
  username: string
  displayName: string | null
  avatarUrl: string | null
  accessToken: string
}

export interface CreateAccountInput {
  userId: string
  provider: OAuthProvider
  providerAccountId: string

  username?: string | null

  accessToken?: string | null
}

export interface UpdateAccountTokensInput {
  accessToken?: string | null
  refreshToken?: string | null
  tokenExpiresAt?: Date | null
  refreshTokenExpiresAt?: Date | null
}
