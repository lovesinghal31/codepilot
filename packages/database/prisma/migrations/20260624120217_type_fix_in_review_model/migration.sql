/*
  Warnings:

  - You are about to drop the column `creratedAt` on the `pull_request_reviews` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "pull_request_reviews" DROP COLUMN "creratedAt",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
