import { Prisma } from "../generated/prisma/client.js"

class EmbeddingQueryBuilder {
  public upsert(
    chunkId: string,
    vector: number[],
    model = "nomic-embed-text",
    dimensions = 768
  ): Prisma.Sql {
    return Prisma.sql`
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
        ${model},
        ${dimensions},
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
}

export const embeddingQueryBuilder = new EmbeddingQueryBuilder()
