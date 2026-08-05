/**
 * Builds a GitHub source URL for a file in the repository's `main` branch.
 *
 * @param repoUrl - The repository URL
 * @param path - The path to the source file
 * @param startLine - The first line to reference
 * @param endLine - The last line to reference
 * @returns The GitHub source URL, optionally including a line or line-range fragment
 */
export function buildSourceUrl(
  repoUrl: string,
  path: string,
  startLine?: number,
  endLine?: number
): string {
  const base = repoUrl.replace(/\/$/, "")
  let url = `${base}/blob/main/${path}`

  if (startLine != null && endLine != null) {
    url += `#L${startLine}-L${endLine}`
  } else if (startLine != null) {
    url += `#L${startLine}`
  }

  return url
}

/**
 * Extract the filename from a file path.
 */
export function getFileName(path: string): string {
  const segments = path.split("/")
  return segments[segments.length - 1] ?? path
}

/**
 * Formats line numbers for display as a single line or range.
 *
 * @param startLine - The first line number
 * @param endLine - The last line number
 * @returns A line label in the form `L<n>` or `L<start>–<end>`
 */
export function formatLineRange(
  startLine: number,
  endLine: number
): string {
  if (startLine === endLine) {
    return `L${startLine}`
  }
  return `L${startLine}–${endLine}`
}
