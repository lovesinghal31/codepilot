/*
  Warnings:

  - You are about to drop the column `installedByAccountId` on the `github_installations` table. All the data in the column will be lost.
  - Added the required column `accountId` to the `github_installations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `accountLogin` to the `github_installations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `accountType` to the `github_installations` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "github_installations" DROP CONSTRAINT "github_installations_installedByAccountId_fkey";

-- DropIndex
DROP INDEX "github_installations_installedByAccountId_idx";

-- DropIndex
DROP INDEX "github_installations_installedByAccountId_key";

-- AlterTable
ALTER TABLE "github_installations" DROP COLUMN "installedByAccountId",
ADD COLUMN     "accountId" BIGINT NOT NULL,
ADD COLUMN     "accountLogin" TEXT NOT NULL,
ADD COLUMN     "accountType" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "github_installations_accountLogin_idx" ON "github_installations"("accountLogin");
