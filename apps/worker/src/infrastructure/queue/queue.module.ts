import { emailConsumer } from "./consumers/email.consumer.js"
import { repositoryConsumer } from "./consumers/repository.consumer.js"
import { embeddingConsumer } from "./consumers/embedding.consumer.js"
import { emailQueueEventsManager } from "./events/email.queue.events.js"
import { repositoryQueueEventsManager } from "./events/repository.queue.events.js"
import { embeddingQueueEventsManager } from "./events/embedding.queue.events.js"
class QueueModule {
  readonly emailConsumer = emailConsumer
  readonly repositoryConsumer = repositoryConsumer
  readonly embeddingConsumer = embeddingConsumer
  readonly emailQueueEvents = emailQueueEventsManager
  readonly repositoryQueueEvents = repositoryQueueEventsManager
  readonly embeddingQueueEvents = embeddingQueueEventsManager

  async close(): Promise<void> {
    await Promise.all([
      this.emailConsumer.close(),
      this.repositoryConsumer.close(),
      this.embeddingConsumer.close(),
      this.emailQueueEvents.close(),
      this.repositoryQueueEvents.close(),
      this.embeddingQueueEvents.close(),
    ])
  }
}

export const queueModule = new QueueModule()
