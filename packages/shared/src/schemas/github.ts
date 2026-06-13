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

const githubRepositorySchema = z.object({
  id: z.number(),
  name: z.string(),
  full_name: z.string(),
  private: z.boolean(),
  html_url: z.string().url(),
  clone_url: z.string().url(),
  default_branch: z.string(),
  description: z.string().nullable(),
  owner: z.object({
    login: z.string(),
  }),
})

const githubRepositoriesSchema = z.array(githubRepositorySchema)

type GithubUser = z.infer<typeof githubUserSchema>
type GithubRepository = z.infer<typeof githubRepositorySchema>

export {
  githubTokenSchema,
  githubUserSchema,
  githubRepositorySchema,
  githubRepositoriesSchema,
}
export type { GithubUser, GithubRepository }
