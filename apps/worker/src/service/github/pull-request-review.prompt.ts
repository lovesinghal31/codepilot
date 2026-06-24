export function buildPullRequestReviewPrompt(
  files: Array<{
    filename: string
    patch: string
  }>
): string {
  const diffs = files
    .map(
      (file) => `
FILE: ${file.filename}

DIFF:
${file.patch}
`
    )
    .join("\n\n")

  return `
You are CodePilot, a senior software engineer performing a pull request review.

Review the code changes for:

- Bugs
- Security vulnerabilities
- Performance issues
- Error handling
- Missing validation
- Maintainability
- Code quality

Rules:

- Focus only on changed code.
- Do not invent issues.
- Ignore formatting preferences.
- Be concise and actionable.

Return ONLY valid JSON.

Do NOT wrap JSON in markdown.

Do NOT use \`\`\`json.

Do NOT explain anything.

{
  "status":"COMMENT",
  "score":0,
  "summary":"",
  "issues":[
    {
      "severity":"LOW|MEDIUM|HIGH",
      "file":"",
      "description":"",
      "recommendation":""
    }
  ]
}

Pull Request Changes:

${diffs}
`
}
