import { beforeEach, describe, expect, it } from 'vitest'

import type { ApiResult } from '@/shared/api/contract'

import type { AuthUserDto, LoginResultDto } from './dto'

import { clearMockRoutes, dispatchMockRoute } from '@/shared/api/adapters/mock/router'
import { registerAuthMockRoutes } from './mock'

describe('auth mock', () => {
  beforeEach(() => {
    clearMockRoutes()
    registerAuthMockRoutes()
  })

  it('支持 admin/admin123 登录并返回 token 和用户 DTO', async () => {
    const result = await dispatchMockRoute<ApiResult<LoginResultDto>>('/auth/login', {
      username: 'admin',
      password: 'admin123',
    })

    expect(result.code).toBe(0)
    expect(result.data.token).toBe('mock-admin-token')
    expect(result.data.user).toEqual({
      id: 1,
      username: 'admin',
      display_name: '管理员',
      email: 'admin@example.com',
    })
  })

  it('账号或密码错误时抛出明确错误', async () => {
    await expect(dispatchMockRoute('/auth/login', {
      username: 'admin',
      password: 'wrong-password',
    })).rejects.toThrow('用户名或密码错误')
  })

  it('支持读取当前用户和退出登录', async () => {
    const profile = await dispatchMockRoute<ApiResult<AuthUserDto>>('/auth/profile', {})
    const logout = await dispatchMockRoute<ApiResult<boolean>>('/auth/logout', {})

    expect(profile.data.username).toBe('admin')
    expect(logout.data).toBe(true)
  })
})
