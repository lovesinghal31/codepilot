import { prisma, Prisma } from "@repo/db"
import { logger } from "@repo/shared/logger/index"
import type { ParsedFile } from "@repo/shared/types/domain/repository/file.types"
import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"

class RepositoryStorageService {
  public async saveFull(
    repositoryId: string,
    parsedFiles: ParsedFile[],
    parsedChunks: ParsedChunk[]
  ): Promise<string[]> {
    logger.info(
      {
        repositoryId,
        files: parsedFiles.length,
        chunks: parsedChunks.length,
      },
      "Saving full repository files and chunks"
    )
    return prisma.$transaction(
      async (tx) => {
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

        const chunkIds = await this.saveInternal(
          tx,
          repositoryId,
          parsedFiles,
          parsedChunks
        )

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

        return chunkIds
      },
      {
        timeout: 60_000,
      }
    )
  }

  public async saveIncremental(
    repositoryId: string,
    parsedFiles: ParsedFile[],
    parsedChunks: ParsedChunk[]
  ): Promise<string[]> {
    logger.info(
      {
        repositoryId,
        files: parsedFiles.length,
        chunks: parsedChunks.length,
      },
      "Saving incremental repository files and chunks"
    )

    return prisma.$transaction(
      async (tx) => {
        const paths = this.normalizePaths(parsedFiles.map((file) => file.path))

        if (paths.length > 0) {
          await tx.codeChunk.deleteMany({
            where: {
              repositoryId,
              path: {
                in: paths,
              },
            },
          })

          await tx.repositoryFile.deleteMany({
            where: {
              repositoryId,
              path: {
                in: paths,
              },
            },
          })
        }

        const chunkIds = await this.saveInternal(
          tx,
          repositoryId,
          parsedFiles,
          parsedChunks
        )

        await tx.repository.update({
          where: {
            id: repositoryId,
          },
          data: {
            lastIngestedAt: new Date(),
          },
        })

        return chunkIds
      },
      {
        timeout: 60_000,
      }
    )
  }

  public async deleteFiles(
    repositoryId: string,
    filePaths: string[]
  ): Promise<void> {
    if (filePaths.length === 0) {
      return
    }

    const normalizedPaths = this.normalizePaths(filePaths)

    await prisma.$transaction(
      async (tx) => {
        const deletedChunks = await tx.codeChunk.deleteMany({
          where: {
            repositoryId,
            path: {
              in: normalizedPaths,
            },
          },
        })

        const deletedFiles = await tx.repositoryFile.deleteMany({
          where: {
            repositoryId,
            path: {
              in: normalizedPaths,
            },
          },
        })

        logger.debug(
          {
            repositoryId,
            requestedPaths: normalizedPaths,
            deletedChunks: deletedChunks.count,
            deletedFiles: deletedFiles.count,
          },
          "Repository files deleted"
        )
      },
      {
        timeout: 30_000,
      }
    )

    logger.info(
      {
        repositoryId,
        deletedFiles: normalizedPaths.length,
      },
      "Deleted repository files"
    )
  }

  private async saveInternal(
    tx: Prisma.TransactionClient,
    repositoryId: string,
    parsedFiles: ParsedFile[],
    parsedChunks: ParsedChunk[]
  ): Promise<string[]> {
    const repositoryFiles = await Promise.all(
      parsedFiles.map((file) =>
        tx.repositoryFile.create({
          data: {
            repositoryId,
            path: this.normalizePath(file.path),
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

    const fileIdMap = new Map(
      repositoryFiles.map((file) => [this.normalizePath(file.path), file.id])
    )

    const createdChunkIds: string[] = []

    for (const chunk of parsedChunks) {
      const fileId = fileIdMap.get(this.normalizePath(chunk.path))

      if (!fileId) {
        continue
      }

      const createdChunk = await tx.codeChunk.create({
        data: {
          repositoryId,
          fileId,
          path: this.normalizePath(chunk.path),
          chunkIndex: chunk.chunkIndex,
          type: chunk.type,
          symbolName: chunk.symbolName,
          content: chunk.content,
          hash: chunk.hash,
          startLine: chunk.startLine,
          endLine: chunk.endLine,
          tokenCount: chunk.tokenCount,
          metadata: chunk.metadata as Prisma.InputJsonObject,
        },
        select: {
          id: true,
        },
      })

      createdChunkIds.push(createdChunk.id)
    }

    return createdChunkIds
  }

  private normalizePath(path: string): string {
    return path.replaceAll("\\", "/")
  }

  private normalizePaths(paths: string[]): string[] {
    return paths.map((path) => this.normalizePath(path))
  }
}

export const repositoryStorageService = new RepositoryStorageService()
