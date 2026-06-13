import { EmailProducer } from "./producers/email.producer.js"
import { RepositoryProducer } from "./producers/repository.producer.js"

class QueueModule {
  readonly emailProducer: EmailProducer
  readonly repositoryProducer: RepositoryProducer

  constructor() {
    this.emailProducer = new EmailProducer()
    this.repositoryProducer = new RepositoryProducer()
  }
}

export const queueModule = new QueueModule()
