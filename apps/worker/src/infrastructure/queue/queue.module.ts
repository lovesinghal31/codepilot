import { emailConsumer } from "./consumers/email.consumer.js"
import { repositoryConsumer } from "./consumers/repository.consumer.js"
import { emailQueueEventsManager } from "./events/email.queue.events.js"
import { repositoryQueueEventsManager } from "./events/repository.queue.events.js"
class QueueModule {
  readonly emailConsumer = emailConsumer
  readonly repositoryConsumer = repositoryConsumer
  readonly emailQueueEvents = emailQueueEventsManager
  readonly repositoryQueueEvents = repositoryQueueEventsManager

  async close(): Promise<void> {
    await Promise.all([
      this.emailConsumer.close(),
      this.repositoryConsumer.close(),
      this.emailQueueEvents.close(),
      this.repositoryQueueEvents.close(),
    ])
  }
}

export const queueModule = new QueueModule()
