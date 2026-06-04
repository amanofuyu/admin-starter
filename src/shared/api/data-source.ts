import { createHttpDataSource } from '@/shared/api/adapters/http-adapter'
import { createMockDataSource } from '@/shared/api/adapters/mock-adapter'

export interface DataSource {
  post<TResponse, TPayload = unknown>(url: string, payload?: TPayload): Promise<TResponse>
}

export type DataSourceType = 'mock' | 'http'

export function createDataSource(type: DataSourceType = getDataSourceType()): DataSource {
  if (type === 'http')
    return createHttpDataSource()

  return createMockDataSource()
}

function getDataSourceType(): DataSourceType {
  const source = import.meta.env.VITE_DATA_SOURCE

  if (source === 'http')
    return 'http'

  return 'mock'
}
