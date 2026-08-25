import { env } from "@repo/shared/config/env"
import { logger } from "@repo/shared/logger/index"
import { ApiError } from "@repo/shared/types/ApiError"
import { StatusCodes } from "http-status-codes"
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
          { status: response.status, statusText: response.statusText },
          "GitHub token exchange failed: %d %s"
        )
        throw new ApiError(
          StatusCodes.UNAUTHORIZED,
          "Failed to Authenticate with GitHub. Please try again later."
        )
      }
      const data = await response.json()
      const parsed = githubTokenSchema.safeParse(data)
      if (!parsed.success) {
        logger.error(
          parsed.error.issues,
          "GitHub token response validation failed: %s"
        )
        throw new ApiError(
          StatusCodes.INTERNAL_SERVER_ERROR,
          "Received invalid response from GitHub. Please try again later."
        )
      }
      return parsed.data.access_token
    } catch (error) {
      logger.error(error, "GitHub token exchange error: %s")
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
          StatusCodes.UNAUTHORIZED,
          "Failed to fetch user information from GitHub. Please try again later."
        )
      }
      const userData = await userResponse.json()
      const parsedUser = githubUserSchema.safeParse(userData)
      if (!parsedUser.success) {
        logger.error(
          parsedUser.error.issues,
          "GitHub user response validation failed"
        )
        throw new ApiError(
          StatusCodes.INTERNAL_SERVER_ERROR,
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
      logger.error(error, "GitHub user fetch error: %s")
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
          { status: response.status, statusText: response.statusText },
          "GitHub email fetch failed"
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
      logger.warn(error, "GitHub email fetch error: %s")
      return null
    }
  }
}
