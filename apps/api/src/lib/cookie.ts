import type { CookieOptions } from "express"
import { env } from "@repo/shared/config/env"

class Cookies {
  private static instance: Cookies
  private readonly isProduction = env.NODE_ENV === "production"

  private constructor() {}

  public static getInstance(): Cookies {
    if (!Cookies.instance) {
      Cookies.instance = new Cookies()
    }
    return Cookies.instance
  }

  private get base(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.isProduction,
      path: "/",
      priority: "high",
    }
  }

  /**
   * Main session cookie
   * Stores session id only
   */
  public get session(): CookieOptions {
    return {
      ...this.base,
      sameSite: "lax",
      /**
       * 7 days
       * Redis TTL should match
       */
      maxAge: 7 * 24 * 60 * 60 * 1000,
    }
  }

  /**
   * OAuth state protection cookie
   * Prevents CSRF in OAuth flow
   */
  public get oauthState(): CookieOptions {
    return {
      ...this.base,
      sameSite: "lax",
      /**
       * Short-lived
       */
      maxAge: 10 * 60 * 1000,
    }
  }

  /**
   * Optional:
   * Sensitive actions
   * Email verification / reset password
   */
  public get temporary(): CookieOptions {
    return {
      ...this.base,
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    }
  }
}

export const cookies = Cookies.getInstance()
