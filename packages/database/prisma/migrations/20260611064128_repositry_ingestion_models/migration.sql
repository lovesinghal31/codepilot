/*
  Warnings:

  - You are about to drop the column `githubUrl` on the `repositories` table. All the data in the column will be lost.
  - You are about to drop the column `language` on the `repositories` table. All the data in the column will be lost.
  - You are about to drop the column `lastIndexedAt` on the `repositories` table. All the data in the column will be lost.
  - You are about to drop the column `contentHash` on the `repository_files` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[repositoryId,path]` on the table `repository_files` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `cloneUrl` to the `repositories` table without a default value. This is not possible if the table is not empty.
  - Added the required column `owner` to the `repositories` table without a default value. This is not possible if the table is not empty.
  - Added the required column `url` to the `repositories` table without a default value. This is not possible if the table is not empty.
  - Added the required column `visibility` to the `repositories` table without a default value. This is not possible if the table is not empty.
  - Made the column `defaultBranch` on table `repositories` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `fileName` to the `repository_files` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hash` to the `repository_files` table without a default value. This is not possible if the table is not empty.
  - Added the required column `size` to the `repository_files` table without a default value. This is not possible if the table is not empty.
  - Made the column `extension` on table `repository_files` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "RepositoryProvider" AS ENUM ('GITHUB');

-- CreateEnum
CREATE TYPE "RepositoryStatus" AS ENUM ('PENDING', 'INGESTING', 'READY', 'FAILED');

-- CreateEnum
CREATE TYPE "IngestionStatus" AS ENUM ('QUEUED', 'RUNNING', 'SUCCESS', 'FAILED');

-- CreateEnum
CREATE TYPE "RepositoryVisibility" AS ENUM ('PUBLIC', 'PRIVATE');

-- CreateEnum
CREATE TYPE "FileLanguage" AS ENUM ('TYPESCRIPT', 'JAVASCRIPT', 'MARKDOWN', 'JSON', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "ChunkType" AS ENUM ('FILE', 'CLASS', 'FUNCTION', 'COMPONENT', 'HOOK', 'OBJECT', 'MARKDOWN_SECTION', 'JSON_OBJECT');

-- AlterTable
ALTER TABLE "repositories" DROP COLUMN "githubUrl",
DROP COLUMN "language",
DROP COLUMN "lastIndexedAt",
ADD COLUMN     "cloneUrl" TEXT NOT NULL,
ADD COLUMN     "lastError" TEXT,
ADD COLUMN     "lastIngestedAt" TIMESTAMP(3),
ADD COLUMN     "lastSyncedAT" TIMESTAMP(3),
ADD COLUMN     "owner" TEXT NOT NULL,
ADD COLUMN     "provider" "RepositoryProvider" NOT NULL DEFAULT 'GITHUB',
ADD COLUMN     "status" "RepositoryStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "totalChunks" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalFiles" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "url" TEXT NOT NULL,
ADD COLUMN     "visibility" "RepositoryVisibility" NOT NULL,
ALTER COLUMN "isPrivate" SET DEFAULT false,
ALTER COLUMN "defaultBranch" SET NOT NULL;

-- AlterTable
ALTER TABLE "repository_files" DROP COLUMN "contentHash",
ADD COLUMN     "fileName" TEXT NOT NULL,
ADD COLUMN     "hash" TEXT NOT NULL,
ADD COLUMN     "isParsed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "language" "FileLanguage" NOT NULL DEFAULT 'UNKNOWN',
ADD COLUMN     "lineCount" INTEGER,
ADD COLUMN     "size" INTEGER NOT NULL,
ADD COLUMN     "tokenCount" INTEGER,
ALTER COLUMN "extension" SET NOT NULL;

-- CreateTable
CREATE TABLE "repository_ingestions" (
    "id" TEXT NOT NULL,
    "repositoryId" TEXT NOT NULL,
    "status" "IngestionStatus" NOT NULL DEFAULT 'QUEUED',
    "branch" TEXT NOT NULL,
    "filesScanned" INTEGER NOT NULL DEFAULT 0,
    "filesParsed" INTEGER NOT NULL DEFAULT 0,
    "chunksCreated" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "durationMs" INTEGER,
    "queueJobId" TEXT,
    "error" TEXT,
    "errorStack" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "repository_ingestions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "code_chunks" (
    "id" TEXT NOT NULL,
    "repositoryId" TEXT NOT NULL,
    "fileId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "chunkIndex" INTEGER NOT NULL,
    "type" "ChunkType" NOT NULL DEFAULT 'FILE',
    "symbolName" TEXT,
    "content" TEXT NOT NULL,
    "summary" TEXT,
    "startLine" INTEGER NOT NULL,
    "endLine" INTEGER NOT NULL,
    "tokenCount" INTEGER,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "code_chunks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "repository_ingestions_repositoryId_idx" ON "repository_ingestions"("repositoryId");

-- CreateIndex
CREATE INDEX "repository_ingestions_status_idx" ON "repository_ingestions"("status");

-- CreateIndex
CREATE INDEX "repository_ingestions_createdAt_idx" ON "repository_ingestions"("createdAt");

-- CreateIndex
CREATE INDEX "code_chunks_repositoryId_idx" ON "code_chunks"("repositoryId");

-- CreateIndex
CREATE INDEX "code_chunks_fileId_idx" ON "code_chunks"("fileId");

-- CreateIndex
CREATE INDEX "code_chunks_path_idx" ON "code_chunks"("path");

-- CreateIndex
CREATE INDEX "code_chunks_type_idx" ON "code_chunks"("type");

-- CreateIndex
CREATE INDEX "code_chunks_symbolName_idx" ON "code_chunks"("symbolName");

-- CreateIndex
CREATE UNIQUE INDEX "code_chunks_fileId_chunkIndex_key" ON "code_chunks"("fileId", "chunkIndex");

-- CreateIndex
CREATE INDEX "repositories_status_idx" ON "repositories"("status");

-- CreateIndex
CREATE INDEX "repositories_githubRepoId_idx" ON "repositories"("githubRepoId");

-- CreateIndex
CREATE INDEX "repository_files_language_idx" ON "repository_files"("language");

-- CreateIndex
CREATE INDEX "repository_files_hash_idx" ON "repository_files"("hash");

-- CreateIndex
CREATE UNIQUE INDEX "repository_files_repositoryId_path_key" ON "repository_files"("repositoryId", "path");

-- AddForeignKey
ALTER TABLE "repository_ingestions" ADD CONSTRAINT "repository_ingestions_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "repositories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "code_chunks" ADD CONSTRAINT "code_chunks_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "repositories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "code_chunks" ADD CONSTRAINT "code_chunks_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "repository_files"("id") ON DELETE CASCADE ON UPDATE CASCADE;
