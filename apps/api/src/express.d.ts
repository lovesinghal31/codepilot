import type { User } from "@repo/db"
import type { Logger } from "pino"

declare global {
  namespace Express {
    interface Request {
      user?: User
      log: Logger
      id: string
    }
  }
}

export {}
