import { App } from "@octokit/app"
import { createAppAuth } from "@octokit/auth-app"
import { env } from "@repo/shared/config/env"

export class GithubAppService {
  private static instance: GithubAppService
  private readonly app: App

  private constructor() {
    this.app = new App({
      appId: env.GITHUB_APP_ID,
      privateKey: env.GITHUB_PRIVATE_KEY,
      webhooks: {
        secret: env.GITHUB_WEBHOOK_SECRET,
      },
    })
  }

  public static getInstance(): GithubAppService {
    if (!this.instance) {
      this.instance = new GithubAppService()
    }
    return this.instance
  }
  
  public getApp(): App {
    return this.app
  }

  public async getInstallationToken(installationId: number): Promise<string> {
    const auth = createAppAuth({
      appId: env.GITHUB_APP_ID,
      privateKey: env.GITHUB_PRIVATE_KEY,
    })
    const result = await auth({
      type: "installation",
      installationId,
    })
    return result.token
  }
}
