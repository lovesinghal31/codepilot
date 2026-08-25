import type { NextFunction, Request, Response } from "express"
import { ApiError } from "@repo/shared/types/ApiError"
import { AUTH_COOKIE_NAME } from "@/modules/auth/auth.constants.js"
import { SessionService } from "@/modules/auth/session/session.service.js"
import { CookieService } from "@/modules/auth/services/cookie.service.js"
import { StatusCodes, getReasonPhrase } from "http-status-codes"

export class AuthMiddleware {
  private readonly sessionService: SessionService
  private readonly cookieService: CookieService

  constructor() {
    this.sessionService = new SessionService()
    this.cookieService = new CookieService()
  }

  public authenticate = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const token = request.cookies?.[AUTH_COOKIE_NAME]
      if (!token) {
        throw new ApiError(
          StatusCodes.UNAUTHORIZED,
          getReasonPhrase(StatusCodes.UNAUTHORIZED)
        )
      }
      const user = await this.sessionService.validateSession(token)
      request.user = user
      next()
    } catch (error) {
      if (error instanceof ApiError && error.statusCode === StatusCodes.UNAUTHORIZED) {
        this.cookieService.clearSessionCookie(response)
      }
      next(error)
    }
  }
  public optional = async (
    request: Request,
    _response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const token = request.cookies?.[AUTH_COOKIE_NAME]
      if (!token) {
        return next()
      }
      const user = await this.sessionService.validateSession(token)
      request.user = user
      next()
    } catch {
      next()
    }
  }
}

export const authMiddleware = new AuthMiddleware()
