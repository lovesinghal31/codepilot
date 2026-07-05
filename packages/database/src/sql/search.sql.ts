import { Prisma } from "../generated/prisma/client.js"

class SearchQueryBuilder {
  public vector(
    repositoryId: string,
    embedding: number[],
    limit = 20
  ): Prisma.Sql {
    const safeLimit = Math.min(Math.max(limit, 1), 100)

    return Prisma.sql`
    SELECT
      cc.id AS "chunkId",
      cc.path,
      cc.content,
      cc."startLine",
      cc."endLine",
      cc.type,
      1 - (
        ce.embedding
        <=>
        ${`[${embedding.join(",")}]`}::vector
      ) AS score
    FROM code_embeddings ce
    INNER JOIN code_chunks cc
      ON cc.id =
      ce."chunkId"
    WHERE
      cc."repositoryId" =
      ${repositoryId}
    ORDER BY
      ce.embedding
      <=>
      ${`[${embedding.join(",")}]`}::vector
    LIMIT ${safeLimit}
  `
  }

  public keyword(repositoryId: string, query: string, limit = 20): Prisma.Sql {
    const safeLimit = Math.min(Math.max(limit, 1), 100)

    return Prisma.sql`
    SELECT
      id AS "chunkId",
      path,
      content,
      "startLine",
      "endLine",
      type,
      ts_rank(
        to_tsvector(
          'english',
          content
        ),
        websearch_to_tsquery(
          'english',
          ${query}
        )
      ) AS score
    FROM code_chunks
    WHERE
      "repositoryId" =
      ${repositoryId}
    AND to_tsvector(
      'english',
      content
    )
    @@ websearch_to_tsquery(
      'english',
      ${query}
    )
    ORDER BY score DESC
    LIMIT ${safeLimit}
  `
  }

  public semantic(
    repositoryId: string,
    vector: string,
    limit = 15
  ): Prisma.Sql {
    const safeLimit = Math.min(Math.max(limit, 1), 100)

    return Prisma.sql`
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
      cc."repositoryId" = ${repositoryId}
    ORDER BY
      ce.embedding
      <=>
      ${vector}::vector
    LIMIT ${safeLimit}
  `
  }

  public fuzzy(
    repositoryId: string,
    likeConditions: string[],
    limit = 10
  ): Prisma.Sql {
    const safeLimit = Math.min(Math.max(limit, 1), 100)

    return Prisma.sql`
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
            LIKE ANY(${likeConditions})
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
          LIKE ANY(${likeConditions})
          THEN 0.5
          ELSE 0
        END
        +
        CASE
          WHEN LOWER(content)
            LIKE ANY(${likeConditions})
          THEN 0.15
          ELSE 0
        END
      ) AS score
    FROM code_chunks
    WHERE
      "repositoryId" = ${repositoryId}
    ORDER BY score DESC
    LIMIT ${safeLimit}
  `
  }
}

export const searchQueryBuilder = new SearchQueryBuilder()
