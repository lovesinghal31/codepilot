import { OAuthProvider } from "@repo/db"

export interface CreateAccountInput {
  userId: string
  provider: OAuthProvider
  providerAccountId: string

  username?: string | null

  accessToken?: string | null
}

export interface UpdateAccountTokensInput {
  accessToken?: string | null
}
