import { repositoryStorageTransaction } from "@repo/db/transaction/repository.storage.transaction"
import { logger } from "@repo/shared/logger/index"
import type { ParsedFile } from "@repo/shared/types/domain/repository/file.types"
import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"

class RepositoryStorageService {
  private readonly repositoryStorageTransaction = repositoryStorageTransaction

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

    const chunkIds = await this.repositoryStorageTransaction.saveFull({
      repositoryId,
      parsedFiles,
      parsedChunks,
    })

    logger.info(
      {
        repositoryId,
        files: parsedFiles.length,
        chunks: parsedChunks.length,
        savedChunks: chunkIds.length,
      },
      "Saved full repository files and chunks"
    )

    return chunkIds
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

    const chunkIds = await this.repositoryStorageTransaction.saveIncremental({
      repositoryId,
      parsedFiles,
      parsedChunks,
    })

    logger.info(
      {
        repositoryId,
        files: parsedFiles.length,
        chunks: parsedChunks.length,
        savedChunks: chunkIds.length,
      },
      "Saved incremental repository files and chunks"
    )

    return chunkIds
  }

  public async deleteFiles(
    repositoryId: string,
    filePaths: string[]
  ): Promise<void> {
    if (filePaths.length === 0) {
      return
    }

    await this.repositoryStorageTransaction.deleteFiles(repositoryId, filePaths)

    logger.info(
      {
        repositoryId,
        files: filePaths.length,
      },
      "Deleted repository files"
    )
  }
}

export const repositoryStorageService = new RepositoryStorageService()
