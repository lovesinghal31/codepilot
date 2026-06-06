import { EmailProducer } from "./producers/email.producer.js"

class QueueModule {
  readonly emailProducer: EmailProducer

  constructor() {
    this.emailProducer = new EmailProducer()
  }
}

export const queueModule = new QueueModule()
