/*
  Warnings:

  - You are about to drop the column `createdAt` on the `pull_request_reviews` table. All the data in the column will be lost.
  - You are about to drop the column `issues` on the `pull_request_reviews` table. All the data in the column will be lost.
  - You are about to drop the column `score` on the `pull_request_reviews` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `pull_request_reviews` table. All the data in the column will be lost.
  - You are about to drop the column `summary` on the `pull_request_reviews` table. All the data in the column will be lost.
  - Added the required column `review` to the `pull_request_reviews` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "pull_request_reviews_status_idx";

-- AlterTable
ALTER TABLE "pull_request_reviews" DROP COLUMN "createdAt",
DROP COLUMN "issues",
DROP COLUMN "score",
DROP COLUMN "status",
DROP COLUMN "summary",
ADD COLUMN     "creratedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "generatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "model" TEXT,
ADD COLUMN     "review" TEXT NOT NULL;

-- DropEnum
DROP TYPE "ReviewStatus";
