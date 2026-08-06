import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"
import type { JsonChunkerService } from "../json-chunker.service.js"

export class PackageJsonChunkerService {
  constructor(private readonly jsonChunker: JsonChunkerService) {}

  public chunk(path: string, content: string): ParsedChunk[] {
    const sections = new Map<string, string>([
      ["root", "PROJECT_INFO"],
      ["scripts", "SCRIPTS"],
      ["dependencies", "DEPENDENCIES"],
      ["devDependencies", "DEV_DEPENDENCIES"],
      ["peerDependencies", "PEER_DEPENDENCIES"],
      ["optionalDependencies", "OPTIONAL_DEPENDENCIES"],
      ["engines", "ENGINES"],
      ["overrides", "OVERRIDES"],
      ["pnpm.overrides", "OVERRIDES"],
      ["workspaces", "WORKSPACES"],
      ["exports", "EXPORTS"],
      ["imports", "IMPORTS"],
    ])

    return this.jsonChunker.chunkWithSections(path, content, sections)
  }
}
