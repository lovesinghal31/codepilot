import { Resend } from "resend"
import { env } from "@repo/shared/config/env"
import { logger } from "@repo/shared/logger/index"
import type {
  VerificationEmailDto,
  WelcomeEmailDto,
  LoginAlertEmailDto,
} from "@repo/shared/schemas/email"

class EmailService {
  private static instance: EmailService
  private readonly resend: Resend

  private constructor() {
    this.resend = new Resend(env.RESEND_API_KEY)
  }

  public static getInstance(): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService()
    }
    return EmailService.instance
  }

  public async sendVerificationEmail(data: VerificationEmailDto) {
    const { to, name, verificationToken } = data
    try {
      await this.resend.emails.send({
        from: "Admin <admin@lovesinghal.me>",
        to,
        subject: "Verify your account",
        template: {
          id: "verify-account",
          variables: {
            name,
            verification_url: `${env.FRONTEND_URL}/verify?token=${verificationToken}`,
          },
        },
      })
      logger.info(`Verification email sent to ${to}`)
    } catch (error) {
      logger.error(`Failed to send verification email to ${to}: ${error}`)
      throw error
    }
  }

  public async sendWelcomeEmail(data: WelcomeEmailDto) {
    const { to, name } = data
    try {
      await this.resend.emails.send({
        from: "Admin <admin@lovesinghal.me>",
        to,
        subject: "Welcome to our platform",
        template: {
          id: "welcome-email",
          variables: {
            name,
          },
        },
      })
      logger.info(`Welcome email sent to ${to}`)
    } catch (error) {
      logger.error(`Failed to send welcome email to ${to}: ${error}`)
      throw error
    }
  }

  public async sendLoginAlertEmail(data: LoginAlertEmailDto) {
    const { to, name, ipAddress, loginTime } = data
    try {
      await this.resend.emails.send({
        from: "Admin <admin@lovesinghal.me>",
        to,
        subject: "New login alert",
        template: {
          id: "login-alert",
          variables: {
            name,
            ip_address: ipAddress,
            login_time: new Date(loginTime).toLocaleString("en-US", {
              timeZone: "UTC",
              hour12: true,
            }),
          },
        },
      })
      logger.info(`Login alert email sent to ${to}`)
    } catch (error) {
      logger.error(`Failed to send login alert email to ${to}: ${error}`)
      throw error
    }
  }
}

export const emailService = EmailService.getInstance()
