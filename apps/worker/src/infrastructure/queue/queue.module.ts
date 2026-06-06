import { emailConsumer } from "./consumers/email.consumer.js"
import { queueEventsManager } from "./queue.events.js"

class QueueModule {
  readonly emailConsumer = emailConsumer
  readonly queueEvents = queueEventsManager

  async close(): Promise<void> {
    await Promise.all([this.emailConsumer.close(), this.queueEvents.close()])
  }
}

export const queueModule = new QueueModule()
