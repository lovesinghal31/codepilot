import type { DbUser } from "@repo/shared/types/database/user"
import type { Logger } from "pino"

declare global {
  namespace Express {
    interface Request {
      user?: DbUser
      log: Logger
      id: string
      validated: {
        body: unknown
        query: unknown
        params: unknown
      }
    }
  }
}

export {}
