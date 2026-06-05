import { describe, expect, it, vi } from 'vitest'

import { createHttpDataSource } from './http-adapter'

describe('http adapter', () => {
  it('有 token 时注入 Authorization 请求头', async () => {
    const post = vi.fn().mockResolvedValue({ data: { code: 0, data: true, message: 'ok' } })
    const client = {
      interceptors: {
        request: {
          use: vi.fn((handler) => {
            const config = handler({ headers: {} })

            expect(config.headers.Authorization).toBe('Bearer mock-token')
          }),
        },
      },
      post,
    }

    const dataSource = createHttpDataSource({
      client,
      getToken: () => 'mock-token',
    })

    await expect(dataSource.post('/demo', { id: 1 })).resolves.toEqual({ code: 0, data: true, message: 'ok' })
    expect(post).toHaveBeenCalledWith('/demo', { id: 1 })
  })

  it('没有 token 时不注入 Authorization 请求头', () => {
    const client = {
      interceptors: {
        request: {
          use: vi.fn((handler) => {
            const config = handler({ headers: {} })

            expect(config.headers.Authorization).toBeUndefined()
          }),
        },
      },
      post: vi.fn(),
    }

    createHttpDataSource({
      client,
      getToken: () => null,
    })
  })
})
