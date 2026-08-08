import Parser from "tree-sitter"
import Json from "tree-sitter-json"
import { CryptoService } from "@repo/shared/lib/crypto"
import type { ParsedChunk } from "@repo/shared/types/domain/repository/chunk.types"

export class JsonChunkerService {
  private readonly cryptoService = CryptoService.getInstance()
  private readonly parser = new Parser()
  private chunkIndex = 0
  private readonly MAX_PROPERTIES_PER_CHUNK = 50
  private readonly MAX_TOKEN_ESTIMATE = 1500

  constructor() {
    this.parser.setLanguage(Json)
  }

  public chunk(path: string, content: string): ParsedChunk[] {
    return this.chunkWithSections(path, content, new Map())
  }

  public chunkWithSections(
    path: string,
    content: string,
    sections: Map<string, string>
  ): ParsedChunk[] {
    this.chunkIndex = 0
    const tree = this.parser.parse(content)
    const chunks: ParsedChunk[] = []

    this.walkNode(tree.rootNode, path, chunks, "root", sections)

    return chunks
  }

  private walkNode(
    node: Parser.SyntaxNode,
    path: string,
    chunks: ParsedChunk[],
    currentPath: string,
    sections: Map<string, string>
  ) {
    if (node.type === "document") {
      node.namedChildren.forEach((child) =>
        this.walkNode(child, path, chunks, currentPath, sections)
      )
      return
    }

    if (this.isObject(node)) {
      this.walkObject(node, path, chunks, currentPath, sections)
      return
    }

    if (this.isArray(node)) {
      this.walkArray(node, path, chunks, currentPath, sections)
      return
    }
  }

  private walkObject(
    node: Parser.SyntaxNode,
    path: string,
    chunks: ParsedChunk[],
    currentPath: string,
    sections: Map<string, string>
  ) {
    const primitiveValues: Record<string, unknown> = {}
    const nestedNodes: {
      key: string
      node: Parser.SyntaxNode
    }[] = []

    for (const pair of node.namedChildren) {
      if (pair.type !== "pair") continue

      const keyNode = pair.childForFieldName("key")
      const valueNode = pair.childForFieldName("value")

      if (!keyNode || !valueNode) continue

      const key = this.getStringValue(keyNode)

      if (this.isPrimitive(valueNode)) {
        primitiveValues[key] = this.getPrimitiveValue(valueNode)
        continue
      }

      nestedNodes.push({ key, node: valueNode })
    }

    const primitiveKeys = Object.keys(primitiveValues)
    if (primitiveKeys.length > 0) {
      const estimatedTokens = this.estimateTokens(primitiveValues)
      if (
        primitiveKeys.length > 100 ||
        estimatedTokens > this.MAX_TOKEN_ESTIMATE
      ) {
        this.splitAndCreateChunks(
          primitiveKeys,
          primitiveValues,
          node,
          path,
          currentPath,
          chunks,
          sections
        )
      } else {
        chunks.push(
          this.createChunk({
            path,
            currentPath,
            value: primitiveValues,
            startLine: node.startPosition.row + 1,
            endLine: node.endPosition.row + 1,
            sections,
          })
        )
      }
    }

    for (const nested of nestedNodes) {
      this.walkNode(
        nested.node,
        path,
        chunks,
        this.buildChildPath(currentPath, nested.key),
        sections
      )
    }
  }

  private splitAndCreateChunks(
    keys: string[],
    values: Record<string, unknown>,
    node: Parser.SyntaxNode,
    path: string,
    currentPath: string,
    chunks: ParsedChunk[],
    sections: Map<string, string>
  ) {
    for (let i = 0; i < keys.length; i += this.MAX_PROPERTIES_PER_CHUNK) {
      const batchKeys = keys.slice(i, i + this.MAX_PROPERTIES_PER_CHUNK)
      const batchValues: Record<string, unknown> = {}
      batchKeys.forEach((key) => {
        batchValues[key] = values[key]
      })
      const partNumber = Math.floor(i / this.MAX_PROPERTIES_PER_CHUNK) + 1
      chunks.push(
        this.createChunk({
          path,
          currentPath,
          value: batchValues,
          startLine: node.startPosition.row + 1,
          endLine: node.endPosition.row + 1,
          sections,
          partSuffix: ` (part ${partNumber})`,
        })
      )
    }
  }

  private walkArray(
    node: Parser.SyntaxNode,
    path: string,
    chunks: ParsedChunk[],
    currentPath: string,
    sections: Map<string, string>
  ) {
    const children = node.namedChildren

    if (children.length === 0) {
      return
    }

    if (children.every((child) => this.isPrimitive(child))) {
      const values = children.map((child) => this.getPrimitiveValue(child))
      chunks.push(
        this.createChunk({
          path,
          currentPath,
          value: values,
          startLine: node.startPosition.row + 1,
          endLine: node.endPosition.row + 1,
          sections,
        })
      )
      return
    }

    children.forEach((child, index) => {
      this.walkNode(child, path, chunks, `${currentPath}[${index}]`, sections)
    })
  }

  private createChunk(params: {
    path: string
    currentPath: string
    value: unknown
    startLine: number
    endLine: number
    sections: Map<string, string>
    partSuffix?: string
  }): ParsedChunk {
    let symbolName = params.currentPath

    if (params.sections.has(params.currentPath)) {
      symbolName = params.sections.get(params.currentPath)!
    } else if (params.currentPath === "root" && params.sections.has("root")) {
      symbolName = params.sections.get("root")!
    }

    if (params.partSuffix) {
      symbolName += params.partSuffix
    }

    const content = [
      `Configuration Path: ${symbolName}`,
      "",
      JSON.stringify(params.value, null, 2),
    ].join("\n")

    return {
      path: params.path,
      chunkIndex: this.chunkIndex++,
      type: "CONFIG",
      symbolName: symbolName,
      content,
      hash: this.cryptoService.hash(content),
      startLine: params.startLine,
      endLine: params.endLine,
      metadata: {
        format: "json",
        jsonPath: params.currentPath,
        depth: this.calculateDepth(params.currentPath),
      },
    }
  }

  private buildChildPath(parent: string, key: string): string {
    return parent === "root" ? key : `${parent}.${key}`
  }

  private calculateDepth(path: string): number {
    if (path === "root") return 0
    return path.split(/[.[\]]/).length
  }

  private estimateTokens(value: unknown): number {
    return JSON.stringify(value).length / 4
  }

  private isPrimitive(node: Parser.SyntaxNode) {
    return (
      node.type === "string" ||
      node.type === "number" ||
      node.type === "true" ||
      node.type === "false" ||
      node.type === "null"
    )
  }

  private isObject(node: Parser.SyntaxNode) {
    return node.type === "object"
  }

  private isArray(node: Parser.SyntaxNode) {
    return node.type === "array"
  }

  private getStringValue(node: Parser.SyntaxNode): string {
    return JSON.parse(node.text)
  }

  private getPrimitiveValue(node: Parser.SyntaxNode): unknown {
    return JSON.parse(node.text)
  }
}
