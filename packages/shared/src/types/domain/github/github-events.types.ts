import type { WebhookEventMap } from "@octokit/webhooks-types"

export type GithubWebhookEvent = keyof WebhookEventMap

export type WebhookEventPayload<T extends GithubWebhookEvent> =
  WebhookEventMap[T]

export type InstallationEvent = WebhookEventMap["installation"]

export type InstallationRepositoriesEvent =
  WebhookEventMap["installation_repositories"]

export type PullRequestEvent = WebhookEventMap["pull_request"]

export type PushEvent = WebhookEventMap["push"]
