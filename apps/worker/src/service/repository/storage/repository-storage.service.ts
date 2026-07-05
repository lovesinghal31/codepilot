import { logger } from "@repo/shared/logger/index"
import { repositoryTransaction } from "@repo/db/transaction/repository.transaction"
import type { ParsedFile } from "@repo/shared/types/domain/repository/file.types"
import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"

class RepositoryStorageService {
  private readonly repositoryTransaction = repositoryTransaction

  async save(
    repositoryId: string,
    parsedFiles: ParsedFile[],
    parsedChunks: ParsedChunk[]
  ): Promise<void> {
    logger.info(
      {
        repositoryId,
        files: parsedFiles.length,
        chunks: parsedChunks.length,
      },
      "Saving repository data to database"
    )

    await this.repositoryTransaction.completeIngestion({
      repositoryId,
      parsedFiles,
      parsedChunks,
    })

    logger.info(
      {
        repositoryId,
      },
      "Repository data saved to database successfully"
    )
  }
}

export const repositoryStorageService = new RepositoryStorageService()
