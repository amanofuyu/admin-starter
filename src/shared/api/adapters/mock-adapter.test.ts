import { describe, expect, it } from 'vitest'

import type { ApiResult } from '@/shared/api/contract'

import type { AuthUserDto } from '@/features/auth/dto'

import { clearMockRoutes } from '@/shared/api/adapters/mock/router'
import { createMockDataSource } from './mock-adapter'

describe('mock adapter', () => {
  it('清理 mock routes 后再次创建数据源会重新注册默认 routes', async () => {
    const firstDataSource = createMockDataSource()
    await expect(firstDataSource.post<ApiResult<AuthUserDto>, Record<string, never>>('/auth/profile', {}))
      .resolves.toMatchObject({
        data: {
          username: 'admin',
        },
      })

    clearMockRoutes()

    const nextDataSource = createMockDataSource()
    await expect(nextDataSource.post<ApiResult<AuthUserDto>, Record<string, never>>('/auth/profile', {}))
      .resolves.toMatchObject({
        data: {
          username: 'admin',
        },
      })
  })
})
