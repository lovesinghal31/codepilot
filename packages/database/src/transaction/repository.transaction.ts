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

class RepositoryTransaction {
  public async completeIngestion(params: {
    repositoryId: string
    parsedFiles: ParsedFile[]
    parsedChunks: ParsedChunk[]
  }): Promise<void> {
    const { repositoryId, parsedFiles, parsedChunks } = params

    await prisma.$transaction(
      async (tx) => {
        await this.cleanup(tx, repositoryId)

        const fileIdMap = await this.createRepositoryFiles(
          tx,
          repositoryId,
          parsedFiles
        )

        await this.createChunks(tx, repositoryId, parsedChunks, fileIdMap)

        await this.updateRepositoryStats(
          tx,
          repositoryId,
          parsedFiles.length,
          parsedChunks.length
        )
      },
      {
        timeout: 60_000,
      }
    )
  }

  private async cleanup(
    tx: Prisma.TransactionClient,
    repositoryId: string
  ) {
    await tx.codeChunk.deleteMany({
      where: { repositoryId },
    })

    await tx.repositoryFile.deleteMany({
      where: { repositoryId },
    })
  }

  private async createRepositoryFiles(
    tx: Prisma.TransactionClient,
    repositoryId: string,
    parsedFiles: ParsedFile[]
  ): Promise<Map<string, string>> {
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

    return new Map(repositoryFiles.map((file) => [file.path, file.id]))
  }

  private async createChunks(
    tx: Prisma.TransactionClient,
    repositoryId: string,
    parsedChunks: ParsedChunk[],
    fileIdMap: Map<string, string>
  ) {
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
          symbolName: undefinedToNull(chunk.symbolName),
          content: chunk.content,
          hash: chunk.hash,
          startLine: chunk.startLine,
          endLine: chunk.endLine,
          tokenCount: undefinedToNull(chunk.tokenCount),
          metadata: chunk.metadata as Prisma.InputJsonObject,
        }
      })
      .filter((chunk): chunk is NonNullable<typeof chunk> => chunk !== null)

    await tx.codeChunk.createMany({
      data: chunkData,
    })
  }

  private async updateRepositoryStats(
    tx: Prisma.TransactionClient,
    repositoryId: string,
    totalFiles: number,
    totalChunks: number
  ) {
    await tx.repository.update({
      where: { id: repositoryId },
      data: {
        totalFiles,
        totalChunks,
        lastIngestedAt: new Date(),
        status: "READY",
      },
    })
  }
}

export const repositoryTransaction = new RepositoryTransaction()
