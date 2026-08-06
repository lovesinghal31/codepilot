import { basename } from "node:path"
import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"
import { JsonChunkerService } from "./json-chunker.service.js"
import { PackageJsonChunkerService } from "./specialized/package-json-chunker.service.js"
import { TsconfigJsonChunkerService } from "./specialized/tsconfig-json-chunker.service.js"
import { TurboJsonChunkerService } from "./specialized/turbo-json-chunker.service.js"
import { ComponentsJsonChunkerService } from "./specialized/components-json-chunker.service.js"

class ConfigChunkerService {
  private readonly jsonChunker: JsonChunkerService
  private readonly packageJsonChunker: PackageJsonChunkerService
  private readonly tsconfigJsonChunker: TsconfigJsonChunkerService
  private readonly turboJsonChunker: TurboJsonChunkerService
  private readonly componentsJsonChunker: ComponentsJsonChunkerService

  constructor() {
    this.jsonChunker = new JsonChunkerService()
    this.packageJsonChunker = new PackageJsonChunkerService(this.jsonChunker)
    this.tsconfigJsonChunker = new TsconfigJsonChunkerService(this.jsonChunker)
    this.turboJsonChunker = new TurboJsonChunkerService(this.jsonChunker)
    this.componentsJsonChunker = new ComponentsJsonChunkerService(
      this.jsonChunker
    )
  }

  public chunk(path: string, content: string): ParsedChunk[] {
    const filename = basename(path)

    switch (filename) {
      case "package.json":
        return this.packageJsonChunker.chunk(path, content)
      case "tsconfig.json":
      case "tsconfig.app.json":
      case "tsconfig.node.json":
      case "tsconfig.build.json":
        return this.tsconfigJsonChunker.chunk(path, content)
      case "turbo.json":
        return this.turboJsonChunker.chunk(path, content)
      case "components.json":
        return this.componentsJsonChunker.chunk(path, content)
      default:
        if (filename.startsWith("tsconfig.") && filename.endsWith(".json")) {
          return this.tsconfigJsonChunker.chunk(path, content)
        }
        return this.jsonChunker.chunk(path, content)
    }
  }
}

export const configChunkerService = new ConfigChunkerService()
