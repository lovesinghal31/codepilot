/*
  Warnings:

  - You are about to drop the column `category` on the `pull_request_reviews` table. All the data in the column will be lost.
  - You are about to drop the column `explanation` on the `pull_request_reviews` table. All the data in the column will be lost.
  - You are about to drop the column `filePath` on the `pull_request_reviews` table. All the data in the column will be lost.
  - You are about to drop the column `githubCommentId` on the `pull_request_reviews` table. All the data in the column will be lost.
  - You are about to drop the column `lineNumber` on the `pull_request_reviews` table. All the data in the column will be lost.
  - You are about to drop the column `recommendation` on the `pull_request_reviews` table. All the data in the column will be lost.
  - You are about to drop the column `severity` on the `pull_request_reviews` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `pull_request_reviews` table. All the data in the column will be lost.
  - Added the required column `status` to the `pull_request_reviews` table without a default value. This is not possible if the table is not empty.
  - Added the required column `summary` to the `pull_request_reviews` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `pull_request_reviews` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('COMMENT', 'APPPROVED', 'CHANGES_REQUESTED');

-- DropIndex
DROP INDEX "pull_request_reviews_severity_idx";

-- AlterTable
ALTER TABLE "pull_request_reviews" DROP COLUMN "category",
DROP COLUMN "explanation",
DROP COLUMN "filePath",
DROP COLUMN "githubCommentId",
DROP COLUMN "lineNumber",
DROP COLUMN "recommendation",
DROP COLUMN "severity",
DROP COLUMN "title",
ADD COLUMN     "githubreviewId" BIGINT,
ADD COLUMN     "status" "ReviewStatus" NOT NULL,
ADD COLUMN     "summary" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;
