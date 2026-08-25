import { CryptoService } from "@repo/shared/lib/crypto"
import { Cache } from "@repo/shared/lib/cache"
import { SessionStatus } from "@repo/db"
import type { DbUser } from "@repo/shared/types/database/user"
import { ApiError } from "@repo/shared/types/ApiError"
import { StatusCodes } from "http-status-codes"
import { sessionRepository } from "@repo/db/repository/session.repository"
import type {
  CreateSessionInput,
  SessionCache,
} from "@repo/shared/types/domain/auth/session.types"
import { cacheKeys } from "@repo/shared/utils/cache-keys"

const SESSION_TTL = 60 * 60 * 24 * 30 // 7 days

export class SessionService {
  private readonly sessionRepository = sessionRepository
  private readonly cryptoService: CryptoService
  private readonly cache: Cache
  private readonly getSessionKey = cacheKeys.sessionkey

  constructor() {
    this.cryptoService = CryptoService.getInstance()
    this.cache = Cache.getInstance()
  }

  public async createSession(
    data: CreateSessionInput
  ): Promise<{ rawToken: string; sessionId: string; createdAt: Date }> {
    const rawToken = this.cryptoService.generateToken()
    const tokenHash = this.cryptoService.hash(rawToken)
    const expiresAt = new Date(Date.now() + SESSION_TTL * 1000)
    const session = await this.sessionRepository.create({
      userId: data.userId,
      tokenHash,
      userAgent: data.userAgent,
      ipAddress: data.ipAddress,
      expiresAt,
    })
    await this.cache.set<SessionCache>(
      this.getSessionKey(tokenHash),
      {
        userId: session.userId,
        status: session.status,
        expiresAt: session.expiresAt.toISOString(),
      },
      SESSION_TTL
    )
    return { rawToken, sessionId: session.id, createdAt: session.createdAt }
  }

  public async validateSession(token: string): Promise<DbUser> {
    const tokenHash = this.cryptoService.hash(token)
    const cacheKey = this.getSessionKey(tokenHash)
    const cached = await this.cache.get<SessionCache>(cacheKey)
    if (cached) {
      if (cached.status !== SessionStatus.ACTIVE) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Session Revoked")
      }
      if (new Date(cached.expiresAt) < new Date()) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Session Expired")
      }
      const dbSession = await this.sessionRepository.findByTokenHash(tokenHash)
      if (!dbSession) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid Session")
      }
      return dbSession.user
    }
    const session = await this.sessionRepository.findByTokenHash(tokenHash)
    if (!session) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid Session")
    }
    if (session.status !== SessionStatus.ACTIVE) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Session Revoked")
    }
    if (session.expiresAt < new Date()) {
      await this.sessionRepository.revoke(session.id, "Session expired")
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Session Expired")
    }
    await this.cache.set<SessionCache>(
      cacheKey,
      {
        userId: session.userId,
        status: session.status,
        expiresAt: session.expiresAt.toISOString(),
      },
      SESSION_TTL
    )
    return session.user
  }

  public async revokeSession(token: string): Promise<void> {
    const tokenHash = this.cryptoService.hash(token)
    const session = await this.sessionRepository.findByTokenHash(tokenHash)
    if (!session) {
      return
    }
    await Promise.all([
      this.sessionRepository.revoke(session.id, "User revoked"),
      this.cache.delete(this.getSessionKey(tokenHash)),
    ])
  }

  public async refreshActivity(sessionId: string): Promise<void> {
    await this.sessionRepository.touch(sessionId)
  }

  public async cleanupExpiredSessions(): Promise<number> {
    return this.sessionRepository.deleteExpiredSessions()
  }
}
