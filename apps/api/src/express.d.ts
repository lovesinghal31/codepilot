import type { IUser } from "@repo/shared/types/database/user"
import type { Logger } from "pino"

declare global {
  namespace Express {
    interface Request {
      user?: IUser
      log: Logger
      id: string
    }
  }
}

export {}
