import { prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import { ollamaProvider } from "../providers/ollama.provider.js"
import { searchQueryBuilder } from "@repo/db/sql/search.sql"
import type { SemanticSearchResult } from "@repo/shared/types/domain/ai/semantic-search"

export class SemanticSearchService {
  private readonly ollamaProvider = ollamaProvider
  private readonly searchQueryBuilder = searchQueryBuilder
  private readonly VECTOR_WEIGHT = 0.65
  private readonly KEYWORD_WEIGHT = 0.35
  private readonly MAX_RESULTS = 10
  private readonly SEARCH_LIMIT = 20

  async search(
    repositoryId: string,
    query: string
  ): Promise<SemanticSearchResult[]> {
    logger.info(
      {
        repositoryId,
        query,
      },
      "Starting semantic search"
    )
    const normalizedQuery = query.trim().toLowerCase()
    /**
     * embed query
     */
    const embedding =
      await this.ollamaProvider.generateEmbedding(normalizedQuery)
    /**
     * parallel retrieval
     */
    const [vectorResults, keywordResults] = await Promise.all([
      prisma.$queryRaw<SemanticSearchResult[]>(
        this.searchQueryBuilder.vector(
          repositoryId,
          embedding.embedding,
          this.SEARCH_LIMIT
        )
      ),
      prisma.$queryRaw<SemanticSearchResult[]>(
        this.searchQueryBuilder.keyword(
          repositoryId,
          normalizedQuery,
          this.SEARCH_LIMIT
        )
      ),
    ])
    /**
     * merge dedup results
     */
    const merged = new Map<string, SemanticSearchResult>()
    /**
     * vector score weight
     */
    for (const result of vectorResults) {
      merged.set(result.chunkId, {
        ...result,
        score: result.score * this.VECTOR_WEIGHT,
      })
    }
    /**
     * keyword boost
     */
    for (const result of keywordResults) {
      const existing = merged.get(result.chunkId)
      const keywordScore = result.score * this.KEYWORD_WEIGHT
      /**
       * exact match boost
       */
      const exactMatchBoost = result.content
        .toLowerCase()
        .includes(normalizedQuery)
        ? 0.3
        : 0
      /**
       * Symbol/type boost
       */
      const symbolBoost =
        result.type === "FUNCTION" || result.type === "CLASS" ? 0.1 : 0
      const totalBoost = keywordScore + exactMatchBoost + symbolBoost

      if (existing) {
        existing.score += totalBoost
        merged.set(result.chunkId, existing)
      } else {
        merged.set(result.chunkId, {
          ...result,
          score: totalBoost,
        })
      }
    }
    /**
     * Path-aware boost
     */
    const boosted = [...merged.values()].map((result) => {
      const path = result.path.toLowerCase()
      let pathBoost = 0
      const queryWords = normalizedQuery.split(/\s+/)
      /**
       * filename match
       */
      for (const word of queryWords) {
        if (path.includes(word)) {
          pathBoost += 0.15
        }
      }
      /**
       * auth/oauth boost
       */
      if (normalizedQuery.includes("oauth")) {
        if (path.includes("oauth")) {
          pathBoost += 0.3
        }
        if (path.includes("auth")) {
          pathBoost += 0.15
        }
      }
      /**
       * callback boost
       */
      if (normalizedQuery.includes("callback")) {
        if (path.includes("callback")) {
          pathBoost += 0.25
        }
        if (result.content.toLowerCase().includes("callback")) {
          pathBoost += 0.2
        }
      }
      return {
        ...result,
        score: result.score + pathBoost,
      }
    })

    /**
     * rerank
     */
    const ranked = boosted
      .sort((a, b) => b.score - a.score)
      .slice(0, this.MAX_RESULTS)

    logger.info(
      {
        repositoryId,
        query,
        vector: vectorResults.length,
        keyword: keywordResults.length,
        finalResults: ranked.length,
      },
      "Semantic search completed"
    )
    return ranked
  }
}

export const semanticSearchService = new SemanticSearchService()
