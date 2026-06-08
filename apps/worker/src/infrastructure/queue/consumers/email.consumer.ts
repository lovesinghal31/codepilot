import { Worker, UnrecoverableError, type Job } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { logger } from "@repo/shared/logger/index"
import { EMAIL_JOB_NAMES } from "@repo/shared/contracts/email"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import type { QueueJobDto } from "@repo/shared/registry/queue"
import { WelcomeEmailProcessor } from "../processors/email/welcome-email.processor.js"
import { VerificationEmailProcessor } from "../processors/email/verfication-email.processor.js"
import { LoginAlertEmailProcessor } from "../processors/email/login-alert-email.processor.js"

export class EmailConsumer {
  private readonly worker: Worker
  private readonly welcomeEmailProcessor = new WelcomeEmailProcessor()
  private readonly verificationEmailProcessor = new VerificationEmailProcessor()
  private readonly loginAlertEmailProcessor = new LoginAlertEmailProcessor()

  constructor() {
    this.worker = new Worker(QUEUE_NAMES.EMAIL, this.processJob.bind(this), {
      connection: redis.duplicate(),
      concurrency: 10,
    })
    this.initializeEvents()
  }

  private async processJob(job: Job): Promise<void> {
    logger.info({ jobId: job.id, jobName: job.name }, "Processing job")
    switch (job.name) {
      case EMAIL_JOB_NAMES.SEND_WELCOME_EMAIL:
        await this.welcomeEmailProcessor.execute(
          job.data as QueueJobDto<typeof EMAIL_JOB_NAMES.SEND_WELCOME_EMAIL>
        )
        break

      case EMAIL_JOB_NAMES.SEND_VERIFICATION_EMAIL:
        await this.verificationEmailProcessor.execute(
          job.data as QueueJobDto<
            typeof EMAIL_JOB_NAMES.SEND_VERIFICATION_EMAIL
          >
        )
        break

      case EMAIL_JOB_NAMES.SEND_LOGIN_ALERT_EMAIL:
        await this.loginAlertEmailProcessor.execute(
          job.data as QueueJobDto<typeof EMAIL_JOB_NAMES.SEND_LOGIN_ALERT_EMAIL>
        )
        break
      default:
        throw new UnrecoverableError(`Unknown job name: ${job.name}`)
    }
  }

  private initializeEvents(): void {
    this.worker.on("ready", () => {
      logger.info("Email worker is ready and listening for jobs...")
    })

    this.worker.on("completed", (job) => {
      logger.info({ jobId: job?.id }, "Job completed")
    })

    this.worker.on("failed", (job, error) => {
      logger.error({ jobId: job?.id, error }, "Job failed")
    })

    this.worker.on("error", (error) => {
      logger.error({ error }, "Worker error")
    })

    this.worker.on("stalled", (jobId) => {
      logger.info({ jobId }, "Job stalled")
    })
  }

  public async close(): Promise<void> {
    await this.worker.close()
    logger.info("Email consumer closed")
  }
}

export const emailConsumer = new EmailConsumer()
