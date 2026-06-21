import { Octokit } from "octokit"
import { GithubAppService } from "./services/github-app.service.js"

export class GithubClientFactory {
  public static async create(installationId: number): Promise<Octokit> {
    const githubAppService = GithubAppService.getInstance()
    const token = await githubAppService.getInstallationToken(installationId)
    return new Octokit({
      auth: token,
    })
  }
}
