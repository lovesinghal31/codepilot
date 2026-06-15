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
  private readonly MAX_PER_FILE = 2
  private readonly MAX_CONTEXT_CHARS = 8_000

  async retrieveContext(input: RetrieveContextInput): Promise<RetrievalResult> {
    logger.info(
      {
        repositoryId: input.repositoryId,
      },
      "Starting hybrid retrieval"
    )

    const rewrittenQuery = await this.rewriteQuery(input.query)

    const queryEmbedding =
      await this.ollamaProvider.generateEmbedding(rewrittenQuery)

    const semanticResults = await this.sematicSearch(
      input.repositoryId,
      queryEmbedding
    )

    const keywordResults = await this.keywordSearch(
      input.repositoryId,
      rewrittenQuery
    )

    const reranked = this.rerankResults([...semanticResults, ...keywordResults])

    const diversified = this.applyFileDiversity(reranked)

    const chunks = diversified.slice(0, this.MAX_RESULTS)

    const context = this.buildContext(chunks)

    const confidence = this.calculateConfidence(chunks)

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
      confidence,
    }
  }

  private async rewriteQuery(query: string): Promise<string> {
    try {
      const prompt = `
You rewrite repository search queries.

Your goal:
convert vague software questions
into better retrieval queries.

Rules:

1. Keep important identifiers.

2. Expand technical intent.

3. Add architecture terms
only if relevant.

4. Keep query concise.

5. Return ONLY the rewritten query.

Examples:

Input:
"how auth works"

Output:
"authentication architecture jwt middleware session login flow"

Input:
"redis usage"

Output:
"redis cache session queue bullmq usage"

Input:
"how ingestion works"

Output:
"repository ingestion parsing chunking indexing worker flow"

Input:
"${query}"

Output:
`

      const rewritten = await this.ollamaProvider.generate(prompt, {
        temperature: 0.1,
        maxTokens: 250,
      })

      const clean = rewritten.trim().replace(/["']/g, "")

      logger.debug(
        {
          original: query,
          rewritten: clean,
        },
        "Query rewritten"
      )

      return clean || query
    } catch (error) {
      logger.warn(
        {
          query,
          error,
        },
        "Query rewrite failed, falling back"
      )

      return query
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
              THEN 0.35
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
              THEN 0.15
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
    const unique = new Map<string, RetrievedChunk>()
    for (const chunk of results) {
      let score = chunk.score
      /**
       * chunk type boost
       */
      if (["FUNCTION", "CLASS", "HOOK", "COMPONENT"].includes(chunk.type)) {
        score += 0.15
      }
      /**
       * symbol boost
       */
      if (chunk.symbolName) {
        score += 0.1
      }
      /**
       * auth/service boost
       */
      if (chunk.path.toLowerCase().includes("service")) {
        score += 0.05
      }
      const updated = {
        ...chunk,
        score,
      }
      const existing = unique.get(chunk.id)
      if (!existing || updated.score > existing.score) {
        unique.set(chunk.id, updated)
      }
    }
    return Array.from(unique.values()).sort((a, b) => b.score - a.score)
  }

  private applyFileDiversity(chunks: RetrievedChunk[]): RetrievedChunk[] {
    const fileCount = new Map<string, number>()
    const filtered: RetrievedChunk[] = []
    for (const chunk of chunks) {
      const count = fileCount.get(chunk.path) ?? 0
      if (count >= this.MAX_PER_FILE) {
        continue
      }
      fileCount.set(chunk.path, count + 1)
      filtered.push(chunk)
    }
    return filtered
  }

  private calculateConfidence(chunks: RetrievedChunk[]): number {
    if (!chunks.length) {
      return 0
    }
    const avg =
      chunks.reduce((sum, chunk) => sum + chunk.score, 0) / chunks.length
    return Number(Math.min(avg, 1).toFixed(2))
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
