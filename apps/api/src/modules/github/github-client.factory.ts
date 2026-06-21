import { App } from "@octokit/app"
import type { Octokit } from "octokit"

import { GithubAppService } from "./services/github-app.service.js"

export type GithubInstallationClient = Awaited<
  ReturnType<App["getInstallationOctokit"]>
> &
  Octokit

export class GithubClientFactory {
  public static async create(
    installationId: number
  ): Promise<GithubInstallationClient> {
    const app = GithubAppService.getInstance()

    const client = await app.getInstallationOctokit(installationId)

    return client as GithubInstallationClient
  }
}
