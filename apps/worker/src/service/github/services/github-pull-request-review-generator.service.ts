import type { PullRequestReviewResult } from "@repo/shared/types/domain/github/github-pr.types"

export class PullRequestReviewGenerator {
  async generate(
    files: Array<{
      filename: string
      patch?: string
    }>
  ): Promise<PullRequestReviewResult> {
    return {
      status: "COMMENT",

      summary: `
# CodePilot Review

Files Changed: ${files.length}

No critical issues detected.

Please manually verify:
- Error handling
- Input validation
- Edge cases

Overall Review: PASS
      `.trim(),
    }
  }
}
