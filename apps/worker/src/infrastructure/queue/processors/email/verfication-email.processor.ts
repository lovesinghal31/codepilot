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
      logger.info({ to: validatedData.to }, "Sending verification email")
      await emailService.sendVerificationEmail(validatedData)
      logger.info({ to: validatedData.to }, "Verification email sent")
    } catch (error) {
      logger.error(
        { to: data.to, error },
        "Verification email processing failed"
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
