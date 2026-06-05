import type { DataSource } from '@/shared/api/data-source'

import { registerMocks } from '@/features/register-mocks'
import { delay } from '@/shared/api/adapters/mock/delay'
import { dispatchMockRoute, hasMockRoutes } from '@/shared/api/adapters/mock/router'

let registered = false

export function createMockDataSource(): DataSource {
  if (!registered || !hasMockRoutes()) {
    registerMocks()
    registered = true
  }

  return {
    async post<TResponse, TPayload = unknown>(url: string, payload?: TPayload) {
      await delay(120)

      return dispatchMockRoute<TResponse, TPayload>(url, payload)
    },
  }
}
