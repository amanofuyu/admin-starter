export interface PageSorter {
  field: string
  order: 'ascend' | 'descend'
}

export interface PageParams<TFilter = Record<string, unknown>> {
  page: number
  limit: number
  filter?: TFilter
  sorter?: PageSorter[]
}

export interface PageResult<T> {
  list: T[]
  total: number
}

export interface ApiResult<T> {
  code: number
  message: string
  data: T
}

export class ApiBusinessError extends Error {
  constructor(
    public readonly code: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiBusinessError'
  }
}

export class ApiContractError extends Error {
  constructor(message = '接口响应结构不符合 ApiResult 契约') {
    super(message)
    this.name = 'ApiContractError'
  }
}

export function unwrapApiResult<T>(result: unknown): T {
  if (!isApiResult<T>(result))
    throw new ApiContractError()

  if (result.code !== 0)
    throw new ApiBusinessError(result.code, result.message)

  return result.data
}

function isApiResult<T>(result: unknown): result is ApiResult<T> {
  if (!result || typeof result !== 'object')
    return false

  const candidate = result as Partial<ApiResult<T>>

  return (
    typeof candidate.code === 'number'
    && typeof candidate.message === 'string'
    && 'data' in candidate
  )
}
