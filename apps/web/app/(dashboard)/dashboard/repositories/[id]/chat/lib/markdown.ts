/**
 * Construct a GitHub file URL from the repository URL and source info.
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
 * Format line range as a display string.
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
