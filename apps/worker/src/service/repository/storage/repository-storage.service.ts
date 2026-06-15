import { prisma, Prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import type { ParsedFile } from "../types/repository.types.js"
import type { ParsedChunk } from "../types/chunk.types.js"

class RepositoryStorageService {
  async save(
    repositoryId: string,
    parsedFiles: ParsedFile[],
    parsedChunks: ParsedChunk[]
  ): Promise<{ chunkIds: string[] }> {
    logger.info(
      {
        repositoryId,
        files: parsedFiles.length,
        chunks: parsedChunks.length,
      },
      "Saving repository data to database"
    )

    const result = await prisma.$transaction(
      async (tx) => {
        /**
         * cleanup previous ingestion
         */
        await tx.codeChunk.deleteMany({
          where: {
            repositoryId,
          },
        })

        await tx.repositoryFile.deleteMany({
          where: {
            repositoryId,
          },
        })

        /**
         * create repository files
         */

        const repositoryFiles = await Promise.all(
          parsedFiles.map((file) =>
            tx.repositoryFile.create({
              data: {
                repositoryId,
                path: file.path,
                fileName: file.path.split("/").pop() ?? "",
                extension: file.extension,
                language: file.language,
                size: file.size,
                hash: file.hash,
                lineCount: file.lineCount,
                isParsed: true,
              },
              select: {
                id: true,
                path: true,
              },
            })
          )
        )

        /**
         * path -> fileId
         */

        const fileIdMap = new Map(
          repositoryFiles.map((file) => [file.path, file.id])
        )

        /**
         * create chunks
         */

        const chunkData = parsedChunks
          .map((chunk) => {
            const fileId = fileIdMap.get(chunk.path)
            if (!fileId) {
              return null
            }
            return {
              repositoryId,
              fileId,
              path: chunk.path,
              chunkIndex: chunk.chunkIndex,
              type: chunk.type,
              symbolName: chunk.symbolName,
              content: chunk.content,
              hash: chunk.hash,
              startLine: chunk.startLine,
              endLine: chunk.endLine,
              tokenCount: chunk.tokenCount,
              metadata: chunk.metadata as Prisma.InputJsonObject,
            }
          })
          .filter((chunk): chunk is NonNullable<typeof chunk> => chunk !== null)
        await tx.codeChunk.createMany({ data: chunkData })

        const savedChunks = await tx.codeChunk.findMany({
          where: {
            repositoryId,
          },
          select: {
            id: true,
          },
        })

        /**
         * repository stats
         */

        await tx.repository.update({
          where: {
            id: repositoryId,
          },
          data: {
            totalFiles: parsedFiles.length,
            totalChunks: parsedChunks.length,
            lastIngestedAt: new Date(),
            status: "READY",
          },
        })
        return {
          chunkIds: savedChunks.map((chunk) => chunk.id),
        }
      },
      {
        timeout: 60_000,
      }
    )
    logger.info(
      {
        repositoryId,
      },
      "Repository data saved to database successfully"
    )
    return result
  }
}

export const repositoryStorageService = new RepositoryStorageService()
