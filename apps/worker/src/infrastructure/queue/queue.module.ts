import { emailConsumer } from "./consumers/email.consumer.js"
import { repositoryConsumer } from "./consumers/repository.consumer.js"
import { embeddingConsumer } from "./consumers/embedding.consumer.js"
import { overviewConsumer } from "./consumers/overveiw.consumer.js"
import { healthConsumer } from "./consumers/health.consumer.js"
import { githubRepositoryConsumer } from "./consumers/github-repo.consumer.js"
import { githubPullRequestConsumer } from "./consumers/github-pull-request.consumer.js"
import { emailQueueEventsManager } from "./events/email.queue.events.js"
import { repositoryQueueEventsManager } from "./events/repository.queue.events.js"
import { embeddingQueueEventsManager } from "./events/embedding.queue.events.js"
import { overviewQueueEventsManager } from "./events/overview.queue.events.js"
import { healthQueueEventsManager } from "./events/health.queue.events.js"
import { githubRepositoryQueueEventsManager } from "./events/github-repo.queue.events.js"
import { githubPullRequestQueueEventsManager } from "./events/github-pull-reqeust.queue.events.js"

class QueueModule {
  readonly emailConsumer = emailConsumer
  readonly repositoryConsumer = repositoryConsumer
  readonly embeddingConsumer = embeddingConsumer
  readonly overviewConsumer = overviewConsumer
  readonly healthConsumer = healthConsumer
  readonly githubRepositoryConsumer = githubRepositoryConsumer
  readonly githubPullRequestConsumer = githubPullRequestConsumer
  readonly emailQueueEvents = emailQueueEventsManager
  readonly repositoryQueueEvents = repositoryQueueEventsManager
  readonly embeddingQueueEvents = embeddingQueueEventsManager
  readonly overviewQueueEvents = overviewQueueEventsManager
  readonly healthQueueEvents = healthQueueEventsManager
  readonly githubRepositoryQueueEvents = githubRepositoryQueueEventsManager
  readonly githubPullRequestQueueEvents = githubPullRequestQueueEventsManager

  async close(): Promise<void> {
    await Promise.all([
      this.emailConsumer.close(),
      this.repositoryConsumer.close(),
      this.embeddingConsumer.close(),
      this.overviewConsumer.close(),
      this.healthConsumer.close(),
      this.githubRepositoryConsumer.close(),
      this.githubPullRequestConsumer.close(),
      this.emailQueueEvents.close(),
      this.repositoryQueueEvents.close(),
      this.embeddingQueueEvents.close(),
      this.overviewQueueEvents.close(),
      this.healthQueueEvents.close(),
      this.githubRepositoryQueueEvents.close(),
      this.githubPullRequestQueueEvents.close(),
    ])
  }
}

export const queueModule = new QueueModule()
