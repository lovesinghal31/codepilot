-- CreateTable
CREATE TABLE "code_embeddings" (
    "id" TEXT NOT NULL,
    "chunkId" TEXT NOT NULL,
    "embedding" vector(768) NOT NULL,
    "model" TEXT NOT NULL,
    "dimensions" INTEGER NOT NULL DEFAULT 768,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "code_embeddings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "code_embeddings_chunkId_key" ON "code_embeddings"("chunkId");

-- CreateIndex
CREATE INDEX "code_embeddings_chunkId_idx" ON "code_embeddings"("chunkId");

-- AddForeignKey
ALTER TABLE "code_embeddings" ADD CONSTRAINT "code_embeddings_chunkId_fkey" FOREIGN KEY ("chunkId") REFERENCES "code_chunks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
