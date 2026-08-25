import type { Request, Response, NextFunction } from "express"
import { ApiError } from "@repo/shared/types/ApiError"
import { StatusCodes } from "http-status-codes"
import { OAuthService } from "@/modules/auth/services/oauth.service.js"
import { SessionService } from "@/modules/auth/session/session.service.js"
import { CookieService } from "@/modules/auth/services/cookie.service.js"
import { env } from "@repo/shared/config/env"
import { AUTH_COOKIE_NAME } from "@/modules/auth/auth.constants.js"
import { ApiResponse } from "@repo/shared/types/ApiResponse"
import { IUser } from "@repo/shared/types/domain/auth/user.types"
import { parseUserAgent } from "@repo/shared/utils/parse-user-agent"
import { queueModule } from "@/queue/queue.module.js"

export class AuthController {
  private readonly oauthService: OAuthService
  private readonly sessionService: SessionService
  private readonly cookieService: CookieService

  constructor() {
    this.oauthService = new OAuthService()
    this.sessionService = new SessionService()
    this.cookieService = new CookieService()
  }

  /**
   * GET /auth/github
   */
  public loginWithGithub = async (
    _request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const url = await this.oauthService.loginWithGithub()
      response.redirect(url)
    } catch (error) {
      next(error)
    }
  }

  /**
   * GET /auth/github/callback
   */
  public githubCallback = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const code = request.query.code
      const state = request.query.state
      if (!code || typeof code !== "string") {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Missing OAuth code")
      }
      if (!state || typeof state !== "string") {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Missing OAuth state")
      }
      const user = await this.oauthService.handleGithubCallback(code, state)
      const { rawToken, sessionId, createdAt } =
        await this.sessionService.createSession({
          userId: user.id,
          userAgent: request.headers["user-agent"],
          ipAddress: request.ip,
        })
      this.cookieService.setSessionCookie(response, rawToken)
      if (user.email && user.username && request.ip) {
        const loginAlertData = {
          to: user.email,
          sessionId,
          username: user.username,
          useragent: parseUserAgent(request.headers["user-agent"]),
          ipAddress: request.ip,
          loginAt: createdAt.toISOString(),
        } as const

        await queueModule.emailProducer.sendLoginAlertEmail(loginAlertData)
      }
      response.redirect(env.FRONTEND_URL)
    } catch (error) {
      next(error)
    }
  }

  /**
   * POST /auth/logout
   */
  public logout = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const token = request.cookies?.[AUTH_COOKIE_NAME]
      if (token) {
        await this.sessionService.revokeSession(token)
      }
      this.cookieService.clearSessionCookie(response)
      response
        .status(StatusCodes.OK)
        .json(new ApiResponse(true, "Logged out successfully"))
    } catch (error) {
      next(error)
    }
  }

  /**
   * GET /auth/me
   */
  public me = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!request.user) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized")
      }
      response.status(StatusCodes.OK).json(
        new ApiResponse<IUser>(true, "User info retrieved successfully", {
          id: request.user.id,
          email: request.user.email,
          username: request.user.username,
          displayName: request.user.displayName,
          avatarUrl: request.user.avatarUrl,
          verified: request.user.verified,
          createdAt: request.user.createdAt,
        })
      )
    } catch (error) {
      next(error)
    }
  }
}
