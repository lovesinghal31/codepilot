import { z } from "zod"

export const welcomeEmailSchema = z.object({
  to: z.string().email(),
  name: z.string().trim().min(1),
})

export const loginAlertEmailSchema = z.object({
  to: z.string().email(),
  sessionId: z.string().uuid(),
  username: z.string().trim().min(1),
  useragent: z.object({
    browser: z.string().trim().min(1),
    os: z.string().trim().min(1),
    device: z.string().trim().min(1),
    summary: z.string().trim().min(1),
  }),
  ipAddress: z.string().trim().min(1),
  loginAt: z.string().trim().min(1),
})

export const verificationEmailSchema = z.object({
  to: z.string().email(),
  name: z.string().trim().min(1),
  verificationToken: z.string().trim().min(1),
})

export type WelcomeEmailDto = z.infer<typeof welcomeEmailSchema>
export type LoginAlertEmailDto = z.infer<typeof loginAlertEmailSchema>
export type VerificationEmailDto = z.infer<typeof verificationEmailSchema>
