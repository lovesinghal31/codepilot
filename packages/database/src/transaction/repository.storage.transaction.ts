import { prisma } from "../client.js"
import { ChunkType, FileLanguage, Prisma } from "../generated/prisma/client.js"
import { undefinedToNull } from "../helpers/utils.js"

interface ParsedFile {
  path: string
  extension: string
  language: FileLanguage
  content: string
  hash: string
  size: number
  lineCount: number
}

interface ParsedChunk {
  path: string
  chunkIndex: number
  type: ChunkType
  symbolName?: string | undefined
  content: string
  hash: string
  startLine: number
  endLine: number
  tokenCount?: number | undefined
  metadata?: Record<string, unknown> | undefined
}

class RepositoryStorageTransaction {
  public async saveFull(params: {
    repositoryId: string
    parsedFiles: ParsedFile[]
    parsedChunks: ParsedChunk[]
  }): Promise<string[]> {
    const { repositoryId, parsedFiles, parsedChunks } = params

    return prisma.$transaction(
      async (tx) => {
        await this.deleteRepositoryData(tx, repositoryId)

        const chunkIds = await this.saveInternal(
          tx,
          repositoryId,
          parsedFiles,
          parsedChunks
        )

        await this.updateRepositoryStats(
          tx,
          repositoryId,
          parsedFiles.length,
          parsedChunks.length
        )

        return chunkIds
      },
      {
        timeout: 60_000,
      }
    )
  }

  public async saveIncremental(params: {
    repositoryId: string
    parsedFiles: ParsedFile[]
    parsedChunks: ParsedChunk[]
  }): Promise<string[]> {
    const { repositoryId, parsedFiles, parsedChunks } = params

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
    const paths = this.normalizePaths(filePaths)

    if (paths.length === 0) {
      return
    }

    await prisma.$transaction(
      async (tx) => {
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
      },
      {
        timeout: 30_000,
      }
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
            extension: file.extension,
            fileName: file.path.split("/").pop() ?? "",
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

    const chunkIds: string[] = []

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
          symbolName: undefinedToNull(chunk.symbolName),
          content: chunk.content,
          hash: chunk.hash,
          startLine: chunk.startLine,
          endLine: chunk.endLine,
          tokenCount: undefinedToNull(chunk.tokenCount),
          metadata: (chunk.metadata ?? {}) as Prisma.InputJsonObject,
        },
        select: {
          id: true,
        },
      })

      chunkIds.push(createdChunk.id)
    }

    return chunkIds
  }

  private async deleteRepositoryData(
    tx: Prisma.TransactionClient,
    repositoryId: string
  ) {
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
  }

  private async updateRepositoryStats(
    tx: Prisma.TransactionClient,
    repositoryId: string,
    totalFiles: number,
    totalChunks: number
  ) {
    await tx.repository.update({
      where: {
        id: repositoryId,
      },
      data: {
        totalFiles,
        totalChunks,
        lastIngestedAt: new Date(),
        status: "READY",
      },
    })
  }

  private normalizePath(path: string): string {
    return path.replaceAll("\\", "/")
  }

  private normalizePaths(paths: string[]): string[] {
    return paths.map((path) => this.normalizePath(path))
  }
}

export const repositoryStorageTransaction = new RepositoryStorageTransaction()
