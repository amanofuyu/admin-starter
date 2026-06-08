export function getErrorMessage(error: unknown, fallback: string): string {
  if (Array.isArray(error)) {
    const first = error.find(item => typeof item === 'object' && item !== null && 'message' in item) as { message?: unknown } | undefined

    if (typeof first?.message === 'string' && first.message)
      return first.message
  }

  if (error instanceof Error && error.message)
    return error.message

  return fallback
}
