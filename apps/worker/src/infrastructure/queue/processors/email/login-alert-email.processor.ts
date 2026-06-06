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
      logger.info(`Processing login alert email for ${validatedData.to}`)
      await emailService.sendLoginAlertEmail(validatedData)
      logger.info(`Login alert email sent to ${validatedData.to}`)
    } catch (error) {
      logger.error(
        `Login alert email processing failed for ${data.to}: ${error}`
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
