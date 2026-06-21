import type {
  GithubWebhookEvent,
  WebhookEventPayload,
  InstallationEvent,
  InstallationRepositoriesEvent,
  PullRequestEvent,
  PushEvent,
} from "@repo/shared/types/domain/github/github-events.types"

import { GithubInstallationService } from "./github-installation.service.js"
import { GithubRepositorySyncService } from "./github-repository-sync.service.js"
import { GithubPrService } from "./github-pr.service.js"
import { GithubPushService } from "./github-push.service.js"

export class GithubWebhookService {
  private readonly githubInstallationService = new GithubInstallationService()
  private readonly githubRepositorySyncService =
    new GithubRepositorySyncService()
  private readonly githubPrService = new GithubPrService()
  private readonly githubPushService = new GithubPushService()

  public async process<T extends GithubWebhookEvent>(
    event: string,
    payload: WebhookEventPayload<T>
  ): Promise<void> {
    switch (event as GithubWebhookEvent) {
      case "installation":
        await this.githubInstallationService.handle(
          payload as InstallationEvent
        )
        return

      case "installation_repositories":
        await this.githubRepositorySyncService.handle(
          payload as InstallationRepositoriesEvent
        )
        return

      case "pull_request":
        await this.githubPrService.handle(payload as PullRequestEvent)
        return

      case "push":
        await this.githubPushService.handle(payload as PushEvent)
        return

      default:
        return
    }
  }
}
