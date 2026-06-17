-- CreateTable
CREATE TABLE "repository_health" (
    "id" TEXT NOT NULL,
    "repositoryId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "strengths" JSONB,
    "issues" JSONB,
    "recommendations" JSONB,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "repository_health_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "repository_health_repositoryId_key" ON "repository_health"("repositoryId");

-- CreateIndex
CREATE INDEX "repository_health_repositoryId_idx" ON "repository_health"("repositoryId");

-- AddForeignKey
ALTER TABLE "repository_health" ADD CONSTRAINT "repository_health_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "repositories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
