import type { z } from "zod"
import { EMAIL_JOB_NAMES } from "../contracts/email.js"
import {
  welcomeEmailSchema,
  loginAlertEmailSchema,
  verificationEmailSchema,
} from "../schemas/email.js"

export const QUEUE_REGISTRY = {
  [EMAIL_JOB_NAMES.SEND_WELCOME_EMAIL]: welcomeEmailSchema,
  [EMAIL_JOB_NAMES.SEND_LOGIN_ALERT_EMAIL]: loginAlertEmailSchema,
  [EMAIL_JOB_NAMES.SEND_VERIFICATION_EMAIL]: verificationEmailSchema,
} as const

export type QueueRegistry = typeof QUEUE_REGISTRY
export type QueueJobName = keyof QueueRegistry
export type QueueJobDto<T extends QueueJobName> = z.infer<QueueRegistry[T]>
