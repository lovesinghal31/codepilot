import { EmbeddingProducer } from "./producers/embedding.producer.js"
import { OverviewProducer } from "./producers/overview.producer.js"

class QueueModule {
  readonly embeddingProducer: EmbeddingProducer
  readonly overviewProducer: OverviewProducer

  constructor() {
    this.embeddingProducer = new EmbeddingProducer()
    this.overviewProducer = new OverviewProducer()
  }
}

export const queueModule = new QueueModule()
