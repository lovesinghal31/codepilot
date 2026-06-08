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
      logger.info({ to: validatedData.to }, "Sending welcome email")
      await emailService.sendWelcomeEmail(validatedData)
      logger.info({ to: validatedData.to }, "Welcome email sent")
    } catch (error) {
      logger.error({ to: data.to, error }, "Welcome email processing failed")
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
