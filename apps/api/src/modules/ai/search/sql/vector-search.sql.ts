import { Prisma } from "@repo/db"

export function vectorSearchQuery(
  repositoryId: string,
  embedding: number[],
  limit = 20
): Prisma.Sql {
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
    LIMIT ${limit}
  `
}
