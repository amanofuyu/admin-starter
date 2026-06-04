export type ObjectValue = Record<string, unknown>

export function getByPath(source: ObjectValue, path: string): unknown {
  return path.split('.').reduce<unknown>((value, key) => {
    if (!isObjectValue(value))
      return undefined

    return value[key]
  }, source)
}

export function setByPath(source: ObjectValue, path: string, value: unknown) {
  const keys = path.split('.')
  const lastKey = keys.pop()

  if (!lastKey)
    return

  let cursor = source

  keys.forEach((key) => {
    if (!isObjectValue(cursor[key]))
      cursor[key] = {}

    cursor = cursor[key] as ObjectValue
  })

  cursor[lastKey] = value
}

export function cloneObject<T extends ObjectValue>(value: T | undefined): T {
  return { ...(value ?? {}) } as T
}

function isObjectValue(value: unknown): value is ObjectValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
