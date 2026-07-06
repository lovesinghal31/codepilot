import fs from "node:fs/promises"
import path from "node:path"
import fg from "fast-glob"
import { logger } from "@repo/shared/logger/index"
import { CryptoService } from "@repo/shared/lib/crypto"
import type { ParsedFile } from "@repo/shared/types/domain/repository/file.types"
import { FileLanguage } from "@repo/db"

class RepositoryParserService {
  private readonly cryptoService = CryptoService.getInstance()

  private readonly supportedExtensions = new Set([
    ".ts",
    ".tsx",
    ".js",
    ".jsx",
    ".md",
    ".json",
  ])

  private readonly MAX_FILE_SIZE = 1024 * 1024 // 1MB

  private readonly ignoredDirectories = [
    "**/node_modules/**",
    "**/.git/**",
    "**/dist/**",
    "**/build/**",
    "**/.next/**",
    "**/coverage/**",
  ]

  private readonly ignoredFiles = [
    "**/pnpm-lock.yaml",
    "**/package-lock.json",
    "**/yarn.lock",
  ]

  async parse(repositoryPath: string): Promise<ParsedFile[]> {
    logger.info({ repositoryPath }, "Parsing repository")

    const files = await fg("**/*", {
      cwd: repositoryPath,
      absolute: true,
      onlyFiles: true,
      ignore: [...this.ignoredDirectories, ...this.ignoredFiles],
    })

    const parsedFiles: ParsedFile[] = []

    for (const filePath of files) {
      const parsedFile = await this.parseSingleFile(repositoryPath, filePath)
      if (parsedFile) {
        parsedFiles.push(parsedFile)
      }
    }
    logger.info(
      {
        filesFound: parsedFiles.length,
      },
      "Finished parsing repository"
    )
    return parsedFiles
  }

  async parseFiles(
    repositoryPath: string,
    filePaths: string[]
  ): Promise<ParsedFile[]> {
    logger.info(
      {
        repositoryPath,
        fileCount: filePaths.length,
      },
      "Parsing specific files in repository"
    )

    const parsedFiles: ParsedFile[] = []

    for (const relativeFilePath of filePaths) {
      const absoluteFilePath = path.join(repositoryPath, relativeFilePath)
      const parsedFile = await this.parseSingleFile(
        repositoryPath,
        absoluteFilePath
      )
      if (parsedFile) {
        parsedFiles.push(parsedFile)
      }
    }
    logger.info(
      {
        filesFound: parsedFiles.length,
        requestedFiles: filePaths.length,
      },
      "Finished parsing specific files in repository"
    )
    return parsedFiles
  }

  private async parseSingleFile(
    repositoryPath: string,
    filePath: string
  ): Promise<ParsedFile | null> {
    const extension = path.extname(filePath)
    if (!this.supportedExtensions.has(extension)) {
      return null
    }
    try {
      const stats = await fs.stat(filePath)
      if (stats.size > this.MAX_FILE_SIZE) {
        logger.warn(
          {
            filePath,
            size: stats.size,
          },
          "Skipping file due to size limit"
        )
        return null
      }

      const content = await fs.readFile(filePath, "utf-8")

      if (!content.trim()) {
        logger.warn(
          {
            filePath,
          },
          "Skipping empty file"
        )
        return null
      }

      return {
        path: path.relative(repositoryPath, filePath),
        extension,
        language: this.detectLanguage(extension),
        content,
        hash: this.cryptoService.hash(content),
        size: stats.size,
        lineCount: content.split("\n").length,
      }
    } catch (error) {
      logger.warn(
        {
          filePath,
          error,
        },
        "Failed to parse file"
      )
      return null
    }
  }

  private detectLanguage(extension: string): FileLanguage {
    switch (extension) {
      case ".ts":
      case ".tsx":
        return "TYPESCRIPT"
      case ".js":
      case ".jsx":
        return "JAVASCRIPT"
      case ".md":
        return "MARKDOWN"
      case ".json":
        return "JSON"
      default:
        return "UNKNOWN"
    }
  }
}

export const repositoryParserService = new RepositoryParserService()
