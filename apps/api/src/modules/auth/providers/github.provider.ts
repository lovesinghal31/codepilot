import { env } from "@repo/shared/config/env"
import { logger } from "@repo/shared/logger/index"
import { ApiError } from "@repo/shared/types/ApiError"
import {
  githubTokenSchema,
  githubUserSchema,
  type GithubUser,
} from "@repo/shared/schemas/github"

export class GithubProvider {
  private readonly clientId: string
  private readonly clientSecret: string
  private readonly callbackUrl: string

  constructor() {
    this.clientId = env.GITHUB_CLIENT_ID
    this.clientSecret = env.GITHUB_CLIENT_SECRET
    this.callbackUrl = env.GITHUB_CALLBACK_URL
  }

  public getAuthorizationUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.callbackUrl,
      scope: "repo read:user user:email",
      state,
      allow_signup: "true",
    })
    return `https://github.com/login/oauth/authorize?${params.toString()}`
  }

  public async exchangeCodeForToken(code: string): Promise<string> {
    try {
      const response = await fetch(
        "https://github.com/login/oauth/access_token",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            client_id: this.clientId,
            client_secret: this.clientSecret,
            code,
            redirect_uri: this.callbackUrl,
          }),
        }
      )
      if (!response.ok) {
        logger.error(
          `GitHub token exchange failed: ${response.status} ${response.statusText}`
        )
        throw new ApiError(
          401,
          "Failed to Authenticate with GitHub. Please try again later."
        )
      }
      const data = await response.json()
      const parsed = githubTokenSchema.safeParse(data)
      if (!parsed.success) {
        logger.error(
          `GitHub token response validation failed: ${JSON.stringify(parsed.error.issues)}`
        )
        throw new ApiError(
          500,
          "Received invalid response from GitHub. Please try again later."
        )
      }
      return parsed.data.access_token
    } catch (error) {
      logger.error(
        `GitHub token exchange error: ${error instanceof Error ? error.message : String(error)}`
      )
      throw error
    }
  }

  public async getGithubUser(accessToken: string): Promise<GithubUser> {
    try {
      const userResponse = await fetch("https://api.github.com/user", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "codepilot",
        },
      })
      if (!userResponse.ok) {
        throw new ApiError(
          401,
          "Failed to fetch user information from GitHub. Please try again later."
        )
      }
      const userData = await userResponse.json()
      const parsedUser = githubUserSchema.safeParse(userData)
      if (!parsedUser.success) {
        logger.error(
          `GitHub user response validation failed: ${JSON.stringify(parsedUser.error.issues)}`
        )
        throw new ApiError(
          500,
          "Received invalid user data from GitHub. Please try again later."
        )
      }
      let email = parsedUser.data.email
      if (!email) {
        email = await this.getPrimaryEmail(accessToken)
      }
      return {
        ...parsedUser.data,
        email,
      }
    } catch (error) {
      logger.error(
        `GitHub user fetch error: ${error instanceof Error ? error.message : String(error)}`
      )
      throw error
    }
  }

  private async getPrimaryEmail(accessToken: string): Promise<string | null> {
    try {
      const response = await fetch("https://api.github.com/user/emails", {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/vnd.github+json",
          "User-Agent": "codepilot",
        },
      })
      if (!response.ok) {
        logger.error(
          `GitHub email fetch failed: ${response.status} ${response.statusText}`
        )
        return null
      }
      const emails = (await response.json()) as {
        email: string
        primary: boolean
        verified: boolean
      }[]

      const primaryEmail = emails.find(
        (email) => email.primary && email.verified
      )

      return primaryEmail?.email ?? null
    } catch (error) {
      logger.warn(
        `GitHub email fetch error: ${error instanceof Error ? error.message : String(error)}`
      )
      return null
    }
  }
}
