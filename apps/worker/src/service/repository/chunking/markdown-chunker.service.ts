import { CryptoService } from "@repo/shared/lib/crypto"
import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"

class MarkdownChunkerService {
  private readonly cryptoService = CryptoService.getInstance()
  chunk(path: string, content: string): ParsedChunk[] {
    const sections = content.split(/^#{1,6}\s/m)
    const chunks: ParsedChunk[] = []
    let lineCursor = 1

    for (const [index, section] of sections.entries()) {
      if (!section.trim()) {
        continue
      }
      const lines = section.split("\n")
      const chunkContent = section.trim()
      chunks.push({
        path,
        chunkIndex: index,
        type: "MARKDOWN_SECTION",
        content: chunkContent,
        hash: this.cryptoService.hash(chunkContent),
        startLine: lineCursor,
        endLine: lineCursor + lines.length,
        metadata: {
          kind: "markdown-section",
        },
      })
      lineCursor += lines.length
    }
    return chunks
  }
}

export const markdownChunkerService = new MarkdownChunkerService()
