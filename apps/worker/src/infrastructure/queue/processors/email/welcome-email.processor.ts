import { UnrecoverableError } from "bullmq"
import {
  welcomeEmailSchema,
  type WelcomeEmailDto,
} from "@repo/shared/schemas/email"
import { logger } from "@repo/shared/logger/index"
import { emailService } from "@/service/email.service.js"

export class WelcomeEmailProcessor {
  async execute(data: WelcomeEmailDto): Promise<void> {
    try {
      const validatedData = welcomeEmailSchema.parse(data)
      logger.info(`Processing welcome email for ${validatedData.to}`)
      await emailService.sendWelcomeEmail(validatedData)
      logger.info(`Welcome email sent to ${validatedData.to}`)
    } catch (error) {
      logger.error(
        `Welcome email processing failed for ${data.to}: ${error}`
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
