import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { OllamaProvider } from "@/modules/ai/providers/ollama.provider.js"
import type {
  RetrieveContextInput,
  RetrievalResult,
  RetrievedChunk,
} from "../types/retrieval.types.js"

export class RetrievalService {
  private readonly ollamaProvider = new OllamaProvider()
  /**
   * tuned for qwen2.5-coder:3b
   */
  private readonly MAX_RESULTS = 8
  private readonly MAX_CONTEXT_CHARS = 8_000

  async retrieveContext(input: RetrieveContextInput): Promise<RetrievalResult> {
    logger.info(
      {
        repositoryId: input.repositoryId,
      },
      "Starting hybrid retrieval"
    )
    const queryEmbedding = await this.ollamaProvider.generateEmbedding(
      input.query
    )

    const semanticResults = await this.sematicSearch(
      input.repositoryId,
      queryEmbedding
    )

    const keywordResults = await this.keywordSearch(
      input.repositoryId,
      input.query
    )

    const reranked = this.rerankResults([...semanticResults, ...keywordResults])

    const chunks = reranked.slice(0, this.MAX_RESULTS)

    const context = this.buildContext(chunks)

    logger.info(
      {
        repositoryId: input.repositoryId,
        retrievedChunks: chunks.length,
      },
      "Hybrid retrieval completed"
    )

    return {
      chunks,
      context,
    }
  }

  private async sematicSearch(
    repositoryId: string,
    embedding: number[]
  ): Promise<RetrievedChunk[]> {
    const vector = `[${embedding.join(",")}]`
    const results = await prisma.$queryRaw<RetrievedChunk[]>`
        SELECT
          cc.id,
          cc.path,
          cc."symbolName",
          cc.type,
          cc.content,
          cc."startLine",
          cc."endLine",
          1 - (
            ce.embedding
            <=>
            ${vector}::vector
          ) AS score
        FROM code_embeddings ce
        INNER JOIN code_chunks cc
          ON cc.id = ce."chunkId"
        WHERE
          cc."repositoryId" =
          ${repositoryId}
        ORDER BY
          ce.embedding
          <=>
          ${vector}::vector
        LIMIT 15
      `
    return results
  }

  private async keywordSearch(
    repositoryId: string,
    query: string
  ): Promise<RetrievedChunk[]> {
    const keywords = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (!keywords.length) {
      return []
    }
    const likeConditions = keywords.map((keyword) => `%${keyword}%`)

    const results = await prisma.$queryRaw<RetrievedChunk[]>`
        SELECT
          id,
          path,
          "symbolName",
          type,
          content,
          "startLine",
          "endLine",
          (
            CASE
              WHEN LOWER(path)
                LIKE ANY(
                  ${likeConditions}
                )
              THEN 0.3
              ELSE 0
            END
            +
            CASE
              WHEN LOWER(
                COALESCE(
                  "symbolName",
                  ''
                )
              )
              LIKE ANY(
                ${likeConditions}
              )
              THEN 0.5
              ELSE 0
            END
            +
            CASE
              WHEN LOWER(content)
                LIKE ANY(
                  ${likeConditions}
                )
              THEN 0.2
              ELSE 0
            END
          ) AS score
        FROM code_chunks
        WHERE
          "repositoryId" =
          ${repositoryId}
        ORDER BY score DESC
        LIMIT 10
      `
    return results
  }

  private rerankResults(results: RetrievedChunk[]): RetrievedChunk[] {
    const uniqueChunks = new Map<string, RetrievedChunk>()

    for (const chunk of results) {
      const existing = uniqueChunks.get(chunk.id)
      let boostedScore = chunk.score
      /**
       * type boosting
       */
      if (["FUNCTION", "CLASS", "HOOK", "COMPONENT"].includes(chunk.type)) {
        boostedScore += 0.15
      }
      /**
       * symbol boost
       */
      if (chunk.symbolName) {
        boostedScore += 0.1
      }
      const mergedChunk = {
        ...chunk,
        score: boostedScore,
      }
      if (!existing || mergedChunk.score > existing.score) {
        uniqueChunks.set(chunk.id, mergedChunk)
      }
    }

    return Array.from(uniqueChunks.values()).sort((a, b) => b.score - a.score)
  }

  private buildContext(chunks: RetrievedChunk[]): string {
    let totalChars = 0

    const contextParts: string[] = []

    for (const chunk of chunks) {
      const section = `
FILE: ${chunk.path}
TYPE: ${chunk.type}
SYMBOL: ${chunk.symbolName ?? "N/A"}
LINES: ${chunk.startLine}-${chunk.endLine}
${chunk.content}
`

      if (totalChars + section.length > this.MAX_CONTEXT_CHARS) {
        break
      }

      totalChars += section.length

      contextParts.push(section)
    }

    return contextParts.join("\n\n---\n\n")
  }
}
