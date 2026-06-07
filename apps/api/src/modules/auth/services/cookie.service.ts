import type { CookieOptions, Response } from "express"
import { env } from "@repo/shared/config/env"
import {
  AUTH_COOKIE_NAME,
  COOKIE_MAX_AGE,
} from "@/modules/auth/auth.constants.js"

export class CookieService {
  private readonly cookieOptions: CookieOptions

  constructor() {
    this.cookieOptions = this.buildCookieOptions()
  }

  public setSessionCookie(response: Response, token: string): void {
    response.cookie(AUTH_COOKIE_NAME, token, this.cookieOptions)
  }

  public clearSessionCookie(response: Response): void {
    response.clearCookie(AUTH_COOKIE_NAME, this.cookieOptions)
  }

  private buildCookieOptions(): CookieOptions {
    const isProduction = env.NODE_ENV === "production"
    return {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "lax" : "lax",
      domain: isProduction ? env.COOKIE_DOMAIN : undefined,
      path: "/",
      maxAge: COOKIE_MAX_AGE,
    }
  }
}
