/*
  Warnings:

  - You are about to drop the column `cretedAt` on the `github_installations` table. All the data in the column will be lost.
  - You are about to drop the column `lastSyncedAT` on the `repositories` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "github_installations" DROP COLUMN "cretedAt",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "repositories" DROP COLUMN "lastSyncedAT",
ADD COLUMN     "lastSyncedAt" TIMESTAMP(3);
