import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { OllamaProvider } from "./ollama.provider.js"
import { GenerateEmbeddingsDto } from "@repo/shared/schemas/embedding"

export class EmbeddingService {
  private readonly MAX_EMBED_CHARS = 6000
  constructor(private readonly ollamaProvider = new OllamaProvider()) {}

  async processChunks(data: GenerateEmbeddingsDto): Promise<void> {
    const chunks = await prisma.codeChunk.findMany({
      where: {
        repositoryId: data.repositoryId,
        id: {
          in: data.chunkIds,
        },
      },
      select: {
        id: true,
        content: true,
      },
    })

    logger.info(
      {
        repositoryId: data.repositoryId,
        batchNumber: data.batchNumber,
        chunkCount: chunks.length,
      },
      "Starting embedding batch"
    )

    let processed = 0
    let failed = 0

    for (const chunk of chunks) {
      try {
        const safeContent = this.truncateForEmbedding(chunk.content)

        const embedding =
          await this.ollamaProvider.generateEmbedding(safeContent)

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
            ${chunk.id},
            ${`[${embedding.join(",")}]`}::vector,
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
      } catch (error) {
        failed++
        logger.error(
          {
            repositoryId: data.repositoryId,

            batchNumber: data.batchNumber,

            chunkId: chunk.id,

            error,
          },
          "Embedding generation failed for chunk"
        )
      }
    }
    logger.info(
      {
        repositoryId: data.repositoryId,
        batchNumber: data.batchNumber,
        processed,
        failed,
      },
      "Embedding batch completed"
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
}
