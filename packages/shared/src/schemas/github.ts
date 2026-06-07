import { z } from "zod"

const githubTokenSchema = z.object({
  access_token: z.string(),
  token_type: z.string(),
  scope: z.string().optional(),
})

const githubUserSchema = z.object({
  id: z.number(),
  login: z.string(),
  avatar_url: z.string().nullable(),
  name: z.string().nullable(),
  email: z.string().nullable(),
})

type GithubUser = z.infer<typeof githubUserSchema>

export { githubTokenSchema, githubUserSchema }
export type { GithubUser }
