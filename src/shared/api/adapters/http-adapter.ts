import axios from 'axios'

import type { DataSource } from '@/shared/api/data-source'

import { getStoredToken } from '@/shared/auth/session-storage'

export interface HttpClient {
  interceptors: {
    request: {
      use(handler: (config: HttpRequestConfig) => HttpRequestConfig): unknown
    }
  }
  post<TResponse, TPayload = unknown>(url: string, payload?: TPayload): Promise<{ data: TResponse }>
}

export interface HttpRequestConfig {
  headers?: Record<string, string>
}

export interface HttpDataSourceOptions {
  baseURL?: string
  client?: HttpClient
  getToken?: () => string | null
}

export function createHttpDataSource(options: HttpDataSourceOptions = {}): DataSource {
  const client = options.client ?? axios.create({
    baseURL: options.baseURL ?? import.meta.env.VITE_API_BASE_URL,
  }) as unknown as HttpClient
  const getToken = options.getToken ?? getStoredToken

  client.interceptors.request.use((config) => {
    const token = getToken()

    if (!token)
      return config

    return {
      ...config,
      headers: {
        ...(config.headers ?? {}),
        Authorization: `Bearer ${token}`,
      },
    }
  })

  return {
    async post<TResponse, TPayload = unknown>(url: string, payload?: TPayload) {
      const response = await client.post<TResponse>(url, payload)

      return response.data
    },
  }
}
