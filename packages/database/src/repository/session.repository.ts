import { prisma } from "../client.js"
import { SessionStatus } from "../generated/prisma/enums.js"
import { undefinedToNull } from "../helpers/utils.js"

class SessionRepository {
  public async create(data: {
    userId: string
    tokenHash: string
    userAgent?: string
    ipAddress?: string
    expiresAt: Date
  }) {
    return prisma.session.create({
      data: {
        userId: data.userId,
        tokenHash: data.tokenHash,
        userAgent: undefinedToNull(data.userAgent),
        ipAddress: undefinedToNull(data.ipAddress),
        expiresAt: data.expiresAt,
      },
    })
  }

  public async findByTokenHash(tokenHash: string) {
    return prisma.session.findUnique({
      where: {
        tokenHash,
      },
      include: {
        user: true,
      },
    })
  }

  public async revoke(sessionId: string, reason?: string) {
    return prisma.session.update({
      where: {
        id: sessionId,
      },
      data: {
        status: SessionStatus.REVOKED,
        revokedAt: new Date(),
        revokedReason: undefinedToNull(reason),
      },
    })
  }

  public async touch(sessionId: string) {
    await prisma.session.update({
      where: {
        id: sessionId,
      },
      data: {
        lastAccessedAt: new Date(),
      },
    })
  }

  public async deleteExpiredSessions() {
    const result = await prisma.session.deleteMany({
      where: {
        OR: [
          {
            expiresAt: {
              lt: new Date(),
            },
          },
          {
            status: SessionStatus.REVOKED,
          },
        ],
      },
    })
    return result.count
  }
}

export const sessionRepository = new SessionRepository()
