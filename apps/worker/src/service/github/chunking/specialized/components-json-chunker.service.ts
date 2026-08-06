import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"
import type { JsonChunkerService } from "../json-chunker.service.js"

export class ComponentsJsonChunkerService {
  constructor(private readonly jsonChunker: JsonChunkerService) {}

  public chunk(path: string, content: string): ParsedChunk[] {
    const sections = new Map<string, string>([
      ["style", "STYLE"],
      ["aliases", "ALIASES"],
      ["tailwind", "TAILWIND"],
      ["rsc", "RSC"],
      ["tsx", "TYPESCRIPT"],
      ["typescript", "TYPESCRIPT"],
    ])

    return this.jsonChunker.chunkWithSections(path, content, sections)
  }
}
