import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { OllamaProvider } from "./ollama.provider.js"
import { GenerateEmbeddingsDto } from "@repo/shared/schemas/embedding"
import { queueModule } from "@/internal-queue/queue.module.js"
import { telemetryService } from "@repo/shared/telemetry/telemetry.service"
import { TELEMETRY_OPERATIONS } from "@repo/shared/telemetry/telemetry.constants"
import { Stopwatch } from "@repo/shared/telemetry/stopwatch"

export class EmbeddingService {
  private readonly BATCH_SIZE = 25
  private readonly MAX_EMBED_CHARS = 4096
  constructor(private readonly ollamaProvider = new OllamaProvider()) {}

  async processChunks(data: GenerateEmbeddingsDto): Promise<void> {
    const timer = new Stopwatch()
    logger.info(
      {
        repositoryId: data.repositoryId,
      },
      "Starting repository embedding generation"
    )

    const chunks = await prisma.codeChunk.findMany({
      where: {
        repositoryId: data.repositoryId,
      },
      select: {
        id: true,
        content: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    })

    let processed = 0
    let failed = 0

    for (let i = 0; i < chunks.length; i += this.BATCH_SIZE) {
      const batch = chunks.slice(i, i + this.BATCH_SIZE)
      const embeddings = await Promise.allSettled(
        batch.map((chunk) => this.generateEmbeddingWithRetry(chunk.content))
      )
      for (let j = 0; j < embeddings.length; j++) {
        const result = embeddings[j]
        const chunk = batch[j]
        if (result?.status === "rejected") {
          failed++
          logger.error(
            {
              repositoryId: data.repositoryId,
              chunkId: chunk?.id,
              error: result.reason,
            },
            "Embedding failed"
          )
          continue
        }
        const vector = result?.value
        await prisma.$executeRaw`
          INSERT INTO code_embeddings (
            id,
            "chunkId",
            embedding,
            model,
            dimensions,
            "createdAt",
            "updatedAt"
          )
          VALUES (
            gen_random_uuid(),
            ${chunk?.id},
            ${`[${vector?.join(",")}]`}::vector,
            'nomic-embed-text',
            768,
            NOW(),
            NOW()
          )
          ON CONFLICT ("chunkId")
          DO UPDATE SET
            embedding = EXCLUDED.embedding,
            model = EXCLUDED.model,
            "updatedAt" = NOW()
        `
        processed++
      }
      logger.info(
        {
          repositoryId: data.repositoryId,
          processed,
          failed,
          total: chunks.length,
        },
        "Embedding progress"
      )
    }
    /**
     * trigger overview
     */
    await queueModule.overviewProducer.generateRepositoryOverview({
      repositoryId: data.repositoryId,
    })

    telemetryService.track({
      operation: TELEMETRY_OPERATIONS.EMBEDDING_GENERATION,
      repositoryId: data.repositoryId,
      durationMs: timer.stop(),
      success: true,
      metadata: {
        processed,
        failed,
      },
    })

    logger.info(
      {
        repositoryId: data.repositoryId,
        processed,
        failed,
      },
      "Repository embedding generation completed"
    )
  }

  private truncateForEmbedding(text: string): string {
    if (text.length <= this.MAX_EMBED_CHARS) {
      return text
    }
    logger.warn(
      {
        originalLength: text.length,
        truncatedTo: this.MAX_EMBED_CHARS,
      },
      "chunk exceeded embedding context limit, truncating"
    )
    /**
     * Keep start + end context
     * Better semantic preservation
     */

    const headLength = Math.floor(this.MAX_EMBED_CHARS * 0.7)
    const tailLength = Math.floor(this.MAX_EMBED_CHARS * 0.3)
    return [text.slice(0, headLength), "\n...\n", text.slice(-tailLength)].join(
      ""
    )
  }

  private async generateEmbeddingWithRetry(
    text: string,
    maxChars: number = this.MAX_EMBED_CHARS,
    attempt: number = 1
  ): Promise<number[]> {
    try {
      const truncated = this.truncateForEmbedding(text)
      return await this.ollamaProvider.generateEmbedding(truncated)
    } catch (error) {
      const isContextError =
        error instanceof Error &&
        (error.message.includes("context length") ||
          error.message.includes("input length exceeds"))

      if (!isContextError || attempt >= 3) {
        throw error
      }
      const reducedMax = Math.floor(maxChars * 0.5)
      logger.warn(
        {
          attempt,
          originalMax: maxChars,
          newMax: reducedMax,
          error: error instanceof Error ? error.message : String(error),
        },
        "Context length exceeded, retrying with smaller chunk size"
      )
      return this.generateEmbeddingWithRetry(text, reducedMax, attempt + 1)
    }
  }
}
