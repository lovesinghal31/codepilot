/*
  Warnings:

  - You are about to drop the column `installedByUserId` on the `github_installations` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[installedByAccountId]` on the table `github_installations` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "github_installations" DROP CONSTRAINT "github_installations_installedByUserId_fkey";

-- AlterTable
ALTER TABLE "github_installations" DROP COLUMN "installedByUserId",
ADD COLUMN     "installedByAccountId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "github_installations_installedByAccountId_key" ON "github_installations"("installedByAccountId");

-- AddForeignKey
ALTER TABLE "github_installations" ADD CONSTRAINT "github_installations_installedByAccountId_fkey" FOREIGN KEY ("installedByAccountId") REFERENCES "accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
