export interface CreateSessionInput {
  userId: string
  userAgent?: string
  ipAddress?: string
}

export interface SessionCache {
  userId: string
  status: string
  expiresAt: string
}
