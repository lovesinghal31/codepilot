import { Queue } from "bullmq"
import { redis } from "@repo/shared/config/redis"
import { EMAIL_JOB_NAMES } from "@repo/shared/contracts/email"
import { QUEUE_NAMES } from "@repo/shared/constants/queue"
import type { QueueJobDto } from "@repo/shared/registry/queue"
import { DEFAULT_JOB_OPTIONS } from "@/queue/config/queue.config.js"

export class EmailProducer {
  private readonly queue: Queue

  constructor() {
    this.queue = new Queue(QUEUE_NAMES.EMAIL, {
      connection: redis.duplicate(),
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    })
  }

  async sendWelcomeEmail(
    payload: QueueJobDto<typeof EMAIL_JOB_NAMES.SEND_WELCOME_EMAIL>
  ) {
    return this.queue.add(EMAIL_JOB_NAMES.SEND_WELCOME_EMAIL, payload, {
      jobId: `${EMAIL_JOB_NAMES.SEND_WELCOME_EMAIL}_${payload.to}`,
    })
  }

  async sendVerificationEmail(
    payload: QueueJobDto<typeof EMAIL_JOB_NAMES.SEND_VERIFICATION_EMAIL>
  ) {
    return this.queue.add(EMAIL_JOB_NAMES.SEND_VERIFICATION_EMAIL, payload, {
      jobId: `${EMAIL_JOB_NAMES.SEND_VERIFICATION_EMAIL}_${payload.to}`,
    })
  }

  async sendLoginAlertEmail(
    payload: QueueJobDto<typeof EMAIL_JOB_NAMES.SEND_LOGIN_ALERT_EMAIL>
  ) {
    return this.queue.add(EMAIL_JOB_NAMES.SEND_LOGIN_ALERT_EMAIL, payload, {
      jobId: `${EMAIL_JOB_NAMES.SEND_LOGIN_ALERT_EMAIL}_${payload.sessionId}`,
    })
  }

  async close(): Promise<void> {
    await this.queue.close()
  }
}
