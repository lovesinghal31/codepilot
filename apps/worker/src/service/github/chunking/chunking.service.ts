import type { ParsedFile } from "@repo/shared/types/domain/repository/file.types"
import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"
import { tsChunkerService } from "./ts-chunker.service.js"
import { markdownChunkerService } from "./markdown-chunker.service.js"
import { fallbackChunkerService } from "./fallback-chunker.service.js"
import { configChunkerService } from "./config-chunker.service.js"

class ChunkingService {
  private readonly tsChunkerService = tsChunkerService
  private readonly markdownChunkerService = markdownChunkerService
  private readonly fallbackChunkerService = fallbackChunkerService
  private readonly configChunkerService = configChunkerService

  chunk(files: ParsedFile[]): ParsedChunk[] {
    const chunks: ParsedChunk[] = []

    for (const file of files) {
      let fileChunks: ParsedChunk[] = []

      switch (file.language) {
        case "TYPESCRIPT":
        case "JAVASCRIPT":
          fileChunks = this.tsChunkerService.chunk(file.path, file.content)
          break
        case "MARKDOWN":
          fileChunks = this.markdownChunkerService.chunk(
            file.path,
            file.content
          )
          break
        case "JSON":
          fileChunks = this.configChunkerService.chunk(file.path, file.content)
          break
        default:
          fileChunks = this.fallbackChunkerService.chunk(
            file.path,
            file.content
          )
      }
      /**
       * fallback
       */
      if (!fileChunks.length) {
        fileChunks = this.fallbackChunkerService.chunk(file.path, file.content)
      }
      chunks.push(...fileChunks)
    }
    return chunks
  }
}

export const chunkingService = new ChunkingService()
