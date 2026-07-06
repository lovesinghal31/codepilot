import { EmailProducer } from "./producers/email.producer.js"
import { GithubRepositoryProducer } from "./producers/github-repo.producer.js"
import { GithubPullRequestProducer } from "./producers/github-pr.producer.js"

class QueueModule {
  readonly emailProducer: EmailProducer
  readonly githubRepositoryProducer: GithubRepositoryProducer
  readonly githubPullRequestProducer: GithubPullRequestProducer

  constructor() {
    this.emailProducer = new EmailProducer()
    this.githubRepositoryProducer = new GithubRepositoryProducer()
    this.githubPullRequestProducer = new GithubPullRequestProducer()
  }

  async close(): Promise<void> {
    await Promise.all([
      this.emailProducer.close(),
      this.githubRepositoryProducer.close(),
      this.githubPullRequestProducer.close(),
    ])
  }
}

export const queueModule = new QueueModule()
