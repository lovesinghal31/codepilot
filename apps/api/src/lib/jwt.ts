import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken"
import { env } from "@repo/shared/config/env"
import { ApiError } from "@repo/shared/types/ApiError"

interface AccessTokenPayload extends JwtPayload {
  sub: string
  sessionId: string
  tokenVersion: number
}

interface RefreshTokenPayload extends JwtPayload {
  sub: string
  sessionId: string
  tokenVersion: number
}

class Jwt {
  private static instance: Jwt
  private readonly issuer = "your-app-name"
  private readonly audience = "your-app-users"

  private constructor() {}

  public static getInstance(): Jwt {
    if (!Jwt.instance) {
      Jwt.instance = new Jwt()
    }
    return Jwt.instance
  }

  public generateAccessToken({
    userId,
    sessionId,
    tokenVersion,
  }: {
    userId: string
    sessionId: string
    tokenVersion: number
  }): string {
    const payload: AccessTokenPayload = {
      sub: userId,
      sessionId,
      tokenVersion,
    }

    const options: SignOptions = {
      expiresIn: "15m",
      issuer: this.issuer,
      audience: this.audience,
      jwtid: crypto.randomUUID(),
      algorithm: "HS256",
    }

    return jwt.sign(payload, env.ACCESS_TOKEN_SECRET, options)
  }

  public generateRefreshToken({
    userId,
    sessionId,
    tokenVersion,
  }: {
    userId: string
    sessionId: string
    tokenVersion: number
  }): string {
    const payload: RefreshTokenPayload = {
      sub: userId,
      sessionId,
      tokenVersion,
    }

    return jwt.sign(payload, env.REFRESH_TOKEN_SECRET, {
      expiresIn: "7d",
      issuer: this.issuer,
      audience: this.audience,
      jwtid: crypto.randomUUID(),
      algorithm: "HS256",
    })
  }

  public verifyAccessToken(token: string): AccessTokenPayload {
    try {
      return jwt.verify(token, env.ACCESS_TOKEN_SECRET, {
        issuer: this.issuer,
        audience: this.audience,
        algorithms: ["HS256"],
      }) as AccessTokenPayload
    } catch {
      throw new ApiError(401, "Invalid or expired access token")
    }
  }

  public verifyRefreshToken(token: string): RefreshTokenPayload {
    try {
      return jwt.verify(token, env.REFRESH_TOKEN_SECRET, {
        issuer: this.issuer,
        audience: this.audience,
        algorithms: ["HS256"],
      }) as RefreshTokenPayload
    } catch {
      throw new ApiError(401, "Invalid or expired refresh token")
    }
  }
}

export const jwtLib = Jwt.getInstance()
