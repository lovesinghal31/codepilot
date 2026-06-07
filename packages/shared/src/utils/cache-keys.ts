export const cacheKeys = {
  user: (userId: string) => `user:${userId}`,
  session: (sessionId: string) => `session:${sessionId}`,
  oauthState: (state: string) => `oauth:state:${state}`,
  githubProfile: (githubId: string) => `github:profile:${githubId}`,
  sessionkey: (tokenHash: string) => `session:${tokenHash}`,
}
