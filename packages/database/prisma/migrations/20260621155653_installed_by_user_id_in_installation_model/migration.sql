/*
  Warnings:

  - A unique constraint covering the columns `[installedByUserId]` on the table `github_installations` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `installedByUserId` to the `github_installations` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "github_installations" ADD COLUMN     "installedByUserId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "github_installations_installedByUserId_key" ON "github_installations"("installedByUserId");

-- CreateIndex
CREATE INDEX "github_installations_installedByUserId_idx" ON "github_installations"("installedByUserId");

-- AddForeignKey
ALTER TABLE "github_installations" ADD CONSTRAINT "github_installations_installedByUserId_fkey" FOREIGN KEY ("installedByUserId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
