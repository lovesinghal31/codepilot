import type { NextFunction, Request, Response } from "express"
import { ApiError } from "@repo/shared/types/ApiError"
import { AUTH_COOKIE_NAME } from "@/modules/auth/auth.constants.js"
import { SessionService } from "@/modules/auth/session/session.service.js"

export class AuthMiddleware {
  private readonly sessionService: SessionService

  constructor() {
    this.sessionService = new SessionService()
  }

  public authenticate = async (
    request: Request,
    _response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const token = request.cookies?.[AUTH_COOKIE_NAME]
      if (!token) {
        throw new ApiError(401, "Unauthorized")
      }
      const user = await this.sessionService.validateSession(token)
      request.user = user
      next()
    } catch (error) {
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
