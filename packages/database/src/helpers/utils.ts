export function normalizeNullable(
  value: string | null | undefined
): string | null {
  return value == null ? null : value.toLowerCase()
}
