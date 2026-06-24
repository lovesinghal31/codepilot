/*
  Warnings:

  - You are about to drop the column `accountId` on the `github_installations` table. All the data in the column will be lost.
  - You are about to drop the column `accountLogin` on the `github_installations` table. All the data in the column will be lost.
  - You are about to drop the column `accountType` on the `github_installations` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "github_installations_accountLogin_idx";

-- AlterTable
ALTER TABLE "github_installations" DROP COLUMN "accountId",
DROP COLUMN "accountLogin",
DROP COLUMN "accountType";

-- CreateIndex
CREATE INDEX "github_installations_installedByAccountId_idx" ON "github_installations"("installedByAccountId");
