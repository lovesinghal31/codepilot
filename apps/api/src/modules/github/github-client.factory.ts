import { Octokit } from "@octokit/rest"
import {
  GithubAppService,
  type GithubInstallationClient,
} from "./services/github-app.service.js"

export class GithubClientFactory {
  static async create(
    installationId: number
  ): Promise<GithubInstallationClient> {
    const app = GithubAppService.getInstance()

    return app.getInstallationOctokit(installationId)
  }
}
