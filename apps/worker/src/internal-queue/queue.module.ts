import { EmbeddingProducer } from "./producers/embedding.producer.js"

class QueueModule {
  readonly embeddingProducer: EmbeddingProducer

  constructor() {
    this.embeddingProducer = new EmbeddingProducer()
  }
}

export const queueModule = new QueueModule()
