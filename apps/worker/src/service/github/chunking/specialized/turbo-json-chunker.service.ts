import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"
import type { JsonChunkerService } from "../json-chunker.service.js"

export class TurboJsonChunkerService {
  constructor(private readonly jsonChunker: JsonChunkerService) {}

  public chunk(path: string, content: string): ParsedChunk[] {
    const sections = new Map<string, string>([
      ["globalDependencies", "GLOBAL"],
      ["globalDotEnv", "GLOBAL"],
      ["globalEnv", "GLOBAL"],
      ["globalPassThroughEnv", "GLOBAL"],
      ["tasks", "TASKS"],
      ["pipeline", "PIPELINES"], // Turbo v1 compat
      ["cache", "CACHE"],
      ["remoteCache", "REMOTE_CACHE"],
    ])

    return this.jsonChunker.chunkWithSections(path, content, sections)
  }
}
