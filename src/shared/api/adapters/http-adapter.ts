import axios from 'axios'

import type { DataSource } from '@/shared/api/data-source'

export function createHttpDataSource(): DataSource {
  const client = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
  })

  return {
    async post<TResponse, TPayload = unknown>(url: string, payload?: TPayload) {
      const response = await client.post<TResponse>(url, payload)

      return response.data
    },
  }
}
