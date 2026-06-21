/*
  Warnings:

  - Made the column `installedByAccountId` on table `github_installations` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "github_installations" DROP CONSTRAINT "github_installations_installedByAccountId_fkey";

-- AlterTable
ALTER TABLE "github_installations" ALTER COLUMN "installedByAccountId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "github_installations" ADD CONSTRAINT "github_installations_installedByAccountId_fkey" FOREIGN KEY ("installedByAccountId") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
