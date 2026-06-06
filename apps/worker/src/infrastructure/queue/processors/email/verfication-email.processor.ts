import { UnrecoverableError } from "bullmq"
import {
  verificationEmailSchema,
  type VerificationEmailDto,
} from "@repo/shared/schemas/email"
import { logger } from "@repo/shared/logger/index"
import { emailService } from "@/service/email.service.js"

export class VerificationEmailProcessor {
  async execute(data: VerificationEmailDto): Promise<void> {
    try {
      const validatedData = verificationEmailSchema.parse(data)
      logger.info(`Processing verification email for ${validatedData.to}`)
      await emailService.sendVerificationEmail(validatedData)
      logger.info(`Verification email sent to ${validatedData.to}`)
    } catch (error) {
      logger.error(
        `Verification email processing failed for ${data.to}: ${error}`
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
