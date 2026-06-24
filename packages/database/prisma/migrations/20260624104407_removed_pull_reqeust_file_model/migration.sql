/*
  Warnings:

  - You are about to drop the `pull_request_files` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "pull_request_files" DROP CONSTRAINT "pull_request_files_pullRequestId_fkey";

-- AlterTable
ALTER TABLE "pull_request_reviews" ADD COLUMN     "issues" JSONB,
ADD COLUMN     "score" INTEGER;

-- DropTable
DROP TABLE "pull_request_files";

-- CreateIndex
CREATE INDEX "pull_request_reviews_status_idx" ON "pull_request_reviews"("status");
