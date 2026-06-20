import { CryptoService } from "@repo/shared/lib/crypto"
import { Project, SyntaxKind } from "ts-morph"
import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"

class TsChunkerService {
  private readonly cryptoService = CryptoService.getInstance()
  private readonly project = new Project({
    useInMemoryFileSystem: true,
  })

  chunk(path: string, content: string): ParsedChunk[] {
    const sourceFile = this.project.createSourceFile(path, content, {
      overwrite: true,
    })
    const chunks: ParsedChunk[] = []

    let chunkIndex = 0
    /**
     *  functions
     */

    sourceFile.getFunctions().forEach((fn) => {
      const name = fn.getName()
      const chunk = fn.getText()
      if (!chunk.trim()) {
        return
      }
      chunks.push({
        path,
        chunkIndex: chunkIndex++,
        type: "FUNCTION",
        symbolName: name,
        content: chunk,
        hash: this.cryptoService.hash(chunk),
        startLine: fn.getStartLineNumber(),
        endLine: fn.getEndLineNumber(),
        metadata: {
          async: fn.isAsync(),
          exported: fn.isExported(),
        },
      })
    })

    /**
     * classes
     */

    sourceFile.getClasses().forEach((cls) => {
      const chunk = cls.getText()
      const name = cls.getName()
      chunks.push({
        path,
        chunkIndex: chunkIndex++,
        type: "CLASS",
        symbolName: name,
        content: chunk,
        hash: this.cryptoService.hash(chunk),
        startLine: cls.getStartLineNumber(),
        endLine: cls.getEndLineNumber(),
        metadata: {
          exported: cls.isExported(),
        },
      })
    })

    /**
     * hooks
     */

    sourceFile.getVariableDeclarations().forEach((variable) => {
      const name = variable.getName()
      if (!name.startsWith("use")) {
        return
      }
      const text = variable.getText()
      chunks.push({
        path,
        chunkIndex: chunkIndex++,
        type: "HOOK",
        symbolName: name,
        content: text,
        hash: this.cryptoService.hash(text),
        startLine: variable.getStartLineNumber(),
        endLine: variable.getEndLineNumber(),
      })
    })
    return chunks
  }
}

export const tsChunkerService = new TsChunkerService()
