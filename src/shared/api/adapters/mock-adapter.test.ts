import { describe, expect, it } from 'vitest'

import { clearMockRoutes, registerMockRoute } from '@/shared/api/adapters/mock/router'
import { createMockDataSource, setMockRouteRegistrar } from './mock-adapter'

describe('mock adapter', () => {
  it('数据源先创建、注册器后设置时仍会在请求前注册 routes', async () => {
    clearMockRoutes()
    const dataSource = createMockDataSource()

    setMockRouteRegistrar(() => {
      registerMockRoute('/demo/late-profile', () => ({
        code: 0,
        message: 'ok',
        data: {
          username: 'admin',
        },
      }))
    })

    await expect(dataSource.post('/demo/late-profile', {}))
      .resolves.toMatchObject({
        data: {
          username: 'admin',
        },
      })
  })

  it('清理 mock routes 后再次创建数据源会重新注册默认 routes', async () => {
    setMockRouteRegistrar(() => {
      registerMockRoute('/demo/profile', () => ({
        code: 0,
        message: 'ok',
        data: {
          username: 'admin',
        },
      }))
    })

    const firstDataSource = createMockDataSource()
    await expect(firstDataSource.post('/demo/profile', {}))
      .resolves.toMatchObject({
        data: {
          username: 'admin',
        },
      })

    clearMockRoutes()

    const nextDataSource = createMockDataSource()
    await expect(nextDataSource.post('/demo/profile', {}))
      .resolves.toMatchObject({
        data: {
          username: 'admin',
        },
      })
  })
})
