import { OllamaProvider } from "@/service/ai/ollama.provider.js"
import { buildPullRequestReviewPrompt } from "../pull-request-review.prompt.js"
import { logger } from "@repo/shared/logger/index"
import { env } from "@repo/shared/config/env"

export class PullRequestReviewGenerator {
  private readonly ollama = new OllamaProvider()

  private readonly MAX_FILES = 30
  private readonly MAX_PATCH_LENGTH = 4000
  private readonly MAX_TOTAL_CONTEXT = 50_000

  private readonly ignoredPatterns = [
    "pnpm-lock.yaml",
    "package-lock.json",
    "yarn.lock",
    ".next/",
    "dist/",
    "build/",
    "coverage/",
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".svg",
    ".webp",
    ".ico",
    ".min.js",
  ]

  public async generate(
    files: Array<{
      filename: string
      patch?: string
    }>
  ): Promise<string> {
    const filteredFiles = this.prepareFiles(files)

    logger.info(
      {
        originalFiles: files.length,
        reviewFiles: filteredFiles.length,
      },
      "Preparing pull request review"
    )

    if (filteredFiles.length === 0) {
      return this.emptyReview()
    }

    const prompt = buildPullRequestReviewPrompt(filteredFiles)

    try {
      const review = await this.ollama.generate(prompt, {
        model: env.OLLAMA_OVERVIEW_MODEL,
        temperature: 0,
        maxTokens: 2000,
        timeoutMs: 150_000,
      })

      return this.wrapReview(review)
    } catch (error) {
      logger.error(
        {
          error,
        },
        "Failed to generate pull request review"
      )

      return this.errorReview()
    }
  }

  private prepareFiles(
    files: Array<{
      filename: string
      patch?: string
    }>
  ): Array<{
    filename: string
    patch: string
  }> {
    let totalContext = 0

    const result: Array<{
      filename: string
      patch: string
    }> = []

    for (const file of files) {
      if (!file.patch) {
        continue
      }

      if (this.shouldIgnore(file.filename)) {
        continue
      }

      const patch =
        file.patch.length > this.MAX_PATCH_LENGTH
          ? file.patch.slice(0, this.MAX_PATCH_LENGTH)
          : file.patch

      if (totalContext + patch.length > this.MAX_TOTAL_CONTEXT) {
        break
      }

      totalContext += patch.length

      result.push({
        filename: file.filename,
        patch,
      })

      if (result.length >= this.MAX_FILES) {
        break
      }
    }

    return result
  }

  private shouldIgnore(filename: string): boolean {
    const lower = filename.toLowerCase()

    return this.ignoredPatterns.some((pattern) =>
      lower.includes(pattern.toLowerCase())
    )
  }

  private wrapReview(review: string): string {
    return `
# 🤖 CodePilot Review

Generated using \`${env.OLLAMA_OVERVIEW_MODEL}\`

---

${review.trim()}
`
  }

  private emptyReview(): string {
    return `
# 🤖 CodePilot Review

No reviewable source code changes were detected.
`
  }

  private errorReview(): string {
    return `
# 🤖 CodePilot Review

Unable to generate an AI review for this pull request.

Please try again later.
`
  }
}
