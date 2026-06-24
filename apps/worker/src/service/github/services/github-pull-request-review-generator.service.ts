import { OllamaProvider } from "@/service/ai/ollama.provider.js"
import { buildPullRequestReviewPrompt } from "../pull-request-review.prompt.js"
import {
  pullRequestReviewSchema,
  type PullRequestReviewResult,
} from "@repo/shared/types/domain/github/github-pr.types"
import { logger } from "@repo/shared/logger/index"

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
  ): Promise<PullRequestReviewResult> {
    const filteredFiles = this.prepareFiles(files)
    logger.info(
      {
        originalFiles: files.length,
        reviewFiles: filteredFiles.length,
      },
      "Preparing to generate pull request review"
    )
    if (filteredFiles.length === 0) {
      return {
        status: "COMMENT",
        score: 10,
        summary: "No reviewable source code changes detected.",
        issues: [],
      }
    }
    const prompt = buildPullRequestReviewPrompt(filteredFiles)
    try {
      const review = await this.ollama.generateStructured(
        prompt,
        pullRequestReviewSchema,
        {
          temperature: 0,
          maxTokens: 2000,
          timeoutMs: 120_000,
        }
      )
      const normalizedReview = this.normalizeReview(review)
      normalizedReview.status = this.calculateReviewStatus(normalizedReview)
      return normalizedReview
    } catch (error) {
      logger.error(
        {
          error,
        },
        "Failed to generate pull request review"
      )
      return this.fallbackReview()
    }
  }

  private prepareFiles(
    files: Array<{
      filename: string
      patch?: string
    }>
  ) {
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

  private calculateReviewStatus(
    review: PullRequestReviewResult
  ): PullRequestReviewResult["status"] {
    if (review.issues.some((issue) => issue.severity === "HIGH")) {
      return "REQUEST_CHANGES"
    }
    if (review.score >= 0) {
      return "APPROVE"
    }
    return "COMMENT"
  }

  private fallbackReview(): PullRequestReviewResult {
    return {
      status: "COMMENT" as const,
      score: 5,
      summary:
        "CodePilot could not complete the automated review. Please perform a manual review.",
      issues: [],
    }
  }

  private normalizeReview(
    review: PullRequestReviewResult
  ): PullRequestReviewResult {
    const normalizedSummary = review.summary.trim()

    return {
      ...review,
      summary:
        normalizedSummary.length > 0
          ? normalizedSummary
          : this.generateFallbackSummary(review),
    }
  }

  private generateFallbackSummary(review: PullRequestReviewResult): string {
    if (review.issues.length === 0) {
      return "No significant issues were detected in this pull request."
    }
    const highCount = review.issues.filter(
      (issue) => issue.severity === "HIGH"
    ).length
    const mediumCount = review.issues.filter(
      (issue) => issue.severity === "MEDIUM"
    ).length
    const lowCount = review.issues.filter(
      (issue) => issue.severity === "LOW"
    ).length
    const parts: string[] = []
    if (highCount > 0) {
      parts.push(`${highCount} high severity issue(s)`)
    }
    if (mediumCount > 0) {
      parts.push(`${mediumCount} medium severity issue(s)`)
    }
    if (lowCount > 0) {
      parts.push(`${lowCount} low severity issue(s)`)
    }
    return `CodePilot detected ${parts.join(", ")}.`
  }
}
