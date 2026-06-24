/*
  Warnings:

  - You are about to drop the column `githubreviewId` on the `pull_request_reviews` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "pull_request_reviews" DROP COLUMN "githubreviewId",
ADD COLUMN     "githubReviewId" BIGINT;
