import { EmailProducer } from "./producers/email.producer.js"
import { RepositoryProducer } from "./producers/repository.producer.js"
import { GithubRepositoryProducer } from "./producers/github-repo.producer.js"
import { GithubPullRequestProducer } from "./producers/github-pr.producer.js"

class QueueModule {
  readonly emailProducer: EmailProducer
  readonly repositoryProducer: RepositoryProducer
  readonly githubRepositoryProducer: GithubRepositoryProducer
  readonly githubPullRequestProducer: GithubPullRequestProducer

  constructor() {
    this.emailProducer = new EmailProducer()
    this.repositoryProducer = new RepositoryProducer()
    this.githubRepositoryProducer = new GithubRepositoryProducer()
    this.githubPullRequestProducer = new GithubPullRequestProducer()
  }
}

export const queueModule = new QueueModule()
