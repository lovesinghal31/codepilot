/*
  Warnings:

  - The values [OBJECT] on the enum `ChunkType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ChunkType_new" AS ENUM ('FILE', 'CLASS', 'FUNCTION', 'COMPONENT', 'HOOK', 'INTERFACE', 'TYPE', 'EXPORT', 'MARKDOWN_SECTION', 'JSON_OBJECT', 'FALLBACK');
ALTER TABLE "public"."code_chunks" ALTER COLUMN "type" DROP DEFAULT;
ALTER TABLE "code_chunks" ALTER COLUMN "type" TYPE "ChunkType_new" USING ("type"::text::"ChunkType_new");
ALTER TYPE "ChunkType" RENAME TO "ChunkType_old";
ALTER TYPE "ChunkType_new" RENAME TO "ChunkType";
DROP TYPE "public"."ChunkType_old";
ALTER TABLE "code_chunks" ALTER COLUMN "type" SET DEFAULT 'FILE';
COMMIT;
