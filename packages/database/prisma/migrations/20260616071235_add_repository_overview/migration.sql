-- CreateTable
CREATE TABLE "repository_overviews" (
    "id" TEXT NOT NULL,
    "repositoryId" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "architecture" TEXT,
    "techStack" JSONB,
    "mainModules" JSONB,
    "patterns" JSONB,
    "entryPoints" JSONB,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "repository_overviews_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "repository_overviews_repositoryId_key" ON "repository_overviews"("repositoryId");

-- CreateIndex
CREATE INDEX "repository_overviews_repositoryId_idx" ON "repository_overviews"("repositoryId");

-- AddForeignKey
ALTER TABLE "repository_overviews" ADD CONSTRAINT "repository_overviews_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "repositories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
