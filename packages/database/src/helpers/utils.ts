export function normalizeNullable(
  value: string | null | undefined
): string | null {
  return value == null ? null : value.toLowerCase()
}

export function undefinedToNull<T>(value: T | null | undefined): T | null {
  return value ?? null
}
