import { cryptoService } from "../lib/crypto.js"

export const cacheKeys = {
  user: (userId: string) => `user:${userId}`,
  session: (sessionId: string) => `session:${sessionId}`,
  oauthState: (state: string) => `oauth:state:${state}`,
  githubProfile: (githubId: string) => `github:profile:${githubId}`,
  sessionkey: (tokenHash: string) => `session:${tokenHash}`,
  repositoryOverview: (repositoryId: string) => `repo:overview:${repositoryId}`,
  repositoryHealth: (repositoryId: string) => `repo:health:${repositoryId}`,
  repositoryWithIngestion: (repositoryId: string) =>
    `repo:ingestion:${repositoryId}`,
  repositoryStatus: (userId: string, repositoryId: string) =>
    `repo:status:${userId}:${repositoryId}`,
}
