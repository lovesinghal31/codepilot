/*
  Warnings:

  - Added the required column `hash` to the `code_chunks` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "code_chunks" ADD COLUMN     "hash" TEXT NOT NULL;
