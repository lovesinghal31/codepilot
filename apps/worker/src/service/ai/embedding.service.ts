import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { OllamaProvider } from "@/service/ai/ollama.provider.js"
import {
  GenerateEmbeddingsDto,
  GenerateChunksEmbeddingsDto,
} from "@repo/shared/schemas/embedding"
import { queueModule } from "@/internal-queue/queue.module.js"
import { telemetryService } from "@repo/shared/telemetry/telemetry.service"
import { TELEMETRY_OPERATIONS } from "@repo/shared/telemetry/telemetry.constants"
import { Stopwatch } from "@repo/shared/telemetry/stopwatch"

export class EmbeddingService {
  private readonly BATCH_SIZE = 25
  private readonly MAX_EMBED_CHARS = 4096
  constructor(private readonly ollamaProvider = new OllamaProvider()) {}

  public async processRepository(data: GenerateEmbeddingsDto): Promise<void> {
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

    await this.processChunkBatch({
      repositoryId: data.repositoryId,
      chunks,
      shouldGenerateOverview: true,
    })
  }

  public async processChunkIds(
    data: GenerateChunksEmbeddingsDto
  ): Promise<void> {
    const chunks = await prisma.codeChunk.findMany({
      where: {
        id: {
          in: data.chunkIds,
        },
      },
      select: {
        id: true,
        content: true,
      },
    })

    await this.processChunkBatch({
      repositoryId: data.repositoryId,
      chunks,
      shouldGenerateOverview: true,
      afterCommitSha: data.afterCommitSha,
    })
  }

  private async processChunkBatch({
    repositoryId,
    chunks,
    shouldGenerateOverview,
    afterCommitSha,
  }: {
    repositoryId: string
    chunks: Array<{
      id: string
      content: string
    }>
    shouldGenerateOverview: boolean
    afterCommitSha?: string
  }): Promise<void> {
    const timer = new Stopwatch()
    logger.info(
      {
        repositoryId,
        chunks: chunks.length,
      },
      "Starting embedding generation"
    )

    let processed = 0
    let failed = 0

    try {
      for (let i = 0; i < chunks.length; i += this.BATCH_SIZE) {
        const batch = chunks.slice(i, i + this.BATCH_SIZE)
        const embeddings = await Promise.allSettled(
          batch.map((chunk) => this.generateEmbeddingWithRetry(chunk.content))
        )
        for (const [index, result] of embeddings.entries()) {
          const chunk = batch[index]
          if (!chunk) {
            continue
          }
          if (result.status === "rejected") {
            failed++
            logger.error(
              {
                repositoryId,
                chunkId: chunk.id,
                error: result.reason,
              },
              "Failed to generate embedding for chunk"
            )
            continue
          }
          await this.upsertEmbedding(chunk.id, result.value)
          processed++
        }

        logger.info(
          {
            repositoryId,
            processed,
            failed,
            total: chunks.length,
          },
          "Embedding generation progress"
        )
      }

      if (shouldGenerateOverview) {
        await queueModule.overviewProducer.generateRepositoryOverview({
          repositoryId,
          afterCommitSha,
        })
      }

      telemetryService.track({
        operation: TELEMETRY_OPERATIONS.EMBEDDING_GENERATION,
        repositoryId,
        durationMs: timer.stop(),
        success: true,
        metadata: {
          processed,
          failed,
          incremental: !shouldGenerateOverview,
        },
      })

      logger.info(
        {
          repositoryId,
          processed,
          failed,
        },
        "Embedding generation completed"
      )
    } catch (error) {
      telemetryService.track({
        operation: TELEMETRY_OPERATIONS.EMBEDDING_GENERATION,
        repositoryId,
        durationMs: timer.stop(),
        success: false,
        metadata: {
          error: error instanceof Error ? error.message : "Unknown error",
        },
      })

      logger.error(
        {
          repositoryId,
          error,
        },
        "Embedding generation failed"
      )

      throw error
    }
  }

  private async upsertEmbedding(
    chunkId: string,
    vector: number[]
  ): Promise<void> {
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
        ${chunkId},
        ${`[${vector.join(",")}]`}::vector,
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
      "Chunk exceeds embedding context window"
    )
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
        },
        "Retrying embedding generation with reduced context"
      )

      return this.generateEmbeddingWithRetry(text, reducedMax, attempt + 1)
    }
  }
}
