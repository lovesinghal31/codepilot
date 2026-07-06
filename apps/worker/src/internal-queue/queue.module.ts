import { EmbeddingProducer } from "./producers/embedding.producer.js"
import { OverviewProducer } from "./producers/overview.producer.js"
import { HealthProducer } from "./producers/health.producer.js"

class QueueModule {
  readonly embeddingProducer: EmbeddingProducer
  readonly overviewProducer: OverviewProducer
  readonly healthProducer: HealthProducer

  constructor() {
    this.embeddingProducer = new EmbeddingProducer()
    this.overviewProducer = new OverviewProducer()
    this.healthProducer = new HealthProducer()
  }

  async close(): Promise<void> {
    await Promise.all([
      this.embeddingProducer.close(),
      this.overviewProducer.close(),
      this.healthProducer.close(),
    ])
  }
}

export const queueModule = new QueueModule()
