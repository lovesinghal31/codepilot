import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"
import type { JsonChunkerService } from "../json-chunker.service.js"

export class TsconfigJsonChunkerService {
  constructor(private readonly jsonChunker: JsonChunkerService) {}

  public chunk(path: string, content: string): ParsedChunk[] {
    const sections = new Map<string, string>([
      ["compilerOptions", "COMPILER_OPTIONS"],
      ["compilerOptions.paths", "PATH_ALIASES"],
      ["include", "INCLUDE"],
      ["exclude", "EXCLUDE"],
      ["references", "REFERENCES"],
      ["watchOptions", "WATCH_OPTIONS"],
    ])

    return this.jsonChunker.chunkWithSections(path, content, sections)
  }
}
