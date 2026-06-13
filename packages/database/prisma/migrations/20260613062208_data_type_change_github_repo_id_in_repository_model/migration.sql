/*
  Warnings:

  - A unique constraint covering the columns `[userId,githubRepoId]` on the table `repositories` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `githubRepoId` on the `repositories` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropIndex
DROP INDEX "repositories_githubRepoId_key";

-- AlterTable
ALTER TABLE "repositories" DROP COLUMN "githubRepoId",
ADD COLUMN     "githubRepoId" BIGINT NOT NULL;

-- CreateIndex
CREATE INDEX "repositories_githubRepoId_idx" ON "repositories"("githubRepoId");

-- CreateIndex
CREATE UNIQUE INDEX "repositories_userId_githubRepoId_key" ON "repositories"("userId", "githubRepoId");
