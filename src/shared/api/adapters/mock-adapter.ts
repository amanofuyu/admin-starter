import type { DataSource } from '@/shared/api/data-source'

import { delay } from '@/shared/api/adapters/mock/delay'
import { dispatchMockRoute, hasMockRoutes } from '@/shared/api/adapters/mock/router'

let registered = false
let mockRouteRegistrar: (() => void) | null = null

export function setMockRouteRegistrar(registrar: () => void) {
  mockRouteRegistrar = registrar
  registered = false
}

export function createMockDataSource(): DataSource {
  ensureMockRoutes()

  return {
    async post<TResponse, TPayload = unknown>(url: string, payload?: TPayload) {
      ensureMockRoutes()
      await delay(120)

      return dispatchMockRoute<TResponse, TPayload>(url, payload)
    },
  }
}

function ensureMockRoutes() {
  if (registered && hasMockRoutes())
    return

  mockRouteRegistrar?.()
  registered = true
}
