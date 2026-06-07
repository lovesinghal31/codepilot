/*
  Warnings:

  - You are about to drop the column `refreshTokenEncrypted` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `refreshTokenExpiresAt` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `tokenExpiresAt` on the `accounts` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "accounts" DROP COLUMN "refreshTokenEncrypted",
DROP COLUMN "refreshTokenExpiresAt",
DROP COLUMN "tokenExpiresAt";
