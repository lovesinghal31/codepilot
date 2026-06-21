import { App } from "@octokit/app"
import { env } from "@repo/shared/config/env"

export class GithubAppService {
  private static instance: App

  static getInstance(): App {
    if (!this.instance) {
      this.instance = new App({
        appId: env.GITHUB_APP_ID,
        privateKey: env.GITHUB_PRIVATE_KEY,
        webhooks: {
          secret: env.GITHUB_WEBHOOK_SECRET,
        },
      })
    }
    return this.instance
  }
}

export type GithubInstallationClient = Awaited<
  ReturnType<App["getInstallationOctokit"]>
>
