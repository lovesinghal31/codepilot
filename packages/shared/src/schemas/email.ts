import { z } from "zod"

export const welcomeEmailSchema = z.object({
  to: z.string().email(),
  name: z.string().trim().min(1),
})

export const verificationEmailSchema = z.object({
  to: z.string().email(),
  name: z.string().trim().min(1),
  verificationToken: z.string().trim().min(1),
})

export type WelcomeEmailDto = z.infer<typeof welcomeEmailSchema>
export type VerificationEmailDto = z.infer<typeof verificationEmailSchema>
