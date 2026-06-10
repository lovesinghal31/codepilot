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
      logger.info({ to }, "Verification email sent")
    } catch (error) {
      logger.error({ to, error }, "Failed to send verification email")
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
      logger.info({ to }, "Welcome email sent")
    } catch (error) {
      logger.error({ to, error }, "Failed to send welcome email")
      throw error
    }
  }

  public async sendLoginAlertEmail(data: LoginAlertEmailDto) {
    const { to, sessionId, username, useragent, ipAddress, loginAt } = data
    try {
      await this.resend.emails.send({
        from: "Admin <admin@lovesinghal.me>",
        to,
        subject: "New login detected on your CodePilot account",
        template: {
          id: "login-alert",
          variables: {
            session_id: sessionId,
            username,
            useragent_browser: useragent.browser,
            useragent_os: useragent.os,
            useragent_device: useragent.device,
            useragent_summary: useragent.summary,
            ip_address: ipAddress,
            login_at: loginAt,
          },
        },
      })
      logger.info({ to }, "Login alert email sent")
    } catch (error) {
      logger.error({ to, error }, "Failed to send login alert email")
      throw error
    }
  }
}

export const emailService = EmailService.getInstance()
