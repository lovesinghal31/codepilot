import { UnrecoverableError } from "bullmq"
import {
  loginAlertEmailSchema,
  type LoginAlertEmailDto,
} from "@repo/shared/schemas/email"
import { logger } from "@repo/shared/logger/index"
import { emailService } from "@/service/email.service.js"

export class LoginAlertEmailProcessor {
  async execute(data: LoginAlertEmailDto): Promise<void> {
    try {
      const validatedData = loginAlertEmailSchema.parse(data)
      logger.info({ to: validatedData.to }, "Sending login alert email")
      await emailService.sendLoginAlertEmail(validatedData)
      logger.info({ to: validatedData.to }, "Login alert email sent")
    } catch (error) {
      logger.error(
        { to: data.to, error },
        "Login alert email processing failed"
      )
      /**
       * Invalid data
       * should never retry
       */
      if (error instanceof Error && error.name === "ZodError") {
        throw new UnrecoverableError(error.message)
      }
      /**
       * Retry resend/network error
       */
      throw error
    }
  }
}
