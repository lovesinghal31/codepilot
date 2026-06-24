import { z } from "zod"

export const githubAppVerificationDto = z.object({
  installationId: z.number().int().positive(),
})

export type GithubAppVerificationDto = z.infer<typeof githubAppVerificationDto>
