import { Prisma } from "../generated/prisma/client.js"

export function keywordSearchQuery(
  repositoryId: string,
  query: string,
  limit = 20
): Prisma.Sql {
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
