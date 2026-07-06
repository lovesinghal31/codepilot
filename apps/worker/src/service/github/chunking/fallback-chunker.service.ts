import { CryptoService } from "@repo/shared/lib/crypto"
import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"

class FallbackChunkerService {
  private readonly cryptoService = CryptoService.getInstance()
  private readonly chunkSize = 200
  private readonly overlap = 30

  chunk(path: string, content: string): ParsedChunk[] {
    const lines = content.split("\n")
    const chunks: ParsedChunk[] = []
    let chunkIndex = 0

    for (let i = 0; i < lines.length; i += this.chunkSize - this.overlap) {
      const chunkLines = lines.slice(i, i + this.chunkSize)
      const chunkContent = chunkLines.join("\n")
      chunks.push({
        path,
        chunkIndex,
        type: "FALLBACK",
        content: chunkContent,
        hash: this.cryptoService.hash(chunkContent),
        startLine: i + 1,
        endLine: Math.min(i + this.chunkSize, lines.length),
      })
      chunkIndex++
    }
    return chunks
  }
}

export const fallbackChunkerService = new FallbackChunkerService()
