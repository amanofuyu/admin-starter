import type { ApiResult } from '@/shared/api/contract'

import type { AuthUserDto, LoginPayload, LoginResultDto } from './dto'

import { registerMockRoute } from '@/shared/api/adapters/mock/router'

const mockUser: AuthUserDto = {
  id: 1,
  username: 'admin',
  display_name: '管理员',
  email: 'admin@example.com',
}

export function registerAuthMockRoutes() {
  registerMockRoute<ApiResult<LoginResultDto>, LoginPayload>('/auth/login', (payload) => {
    if (payload?.username !== 'admin' || payload.password !== 'admin123')
      throw new Error('用户名或密码错误')

    return ok({
      token: 'mock-admin-token',
      user: mockUser,
    })
  })

  registerMockRoute<ApiResult<AuthUserDto>, Record<string, never>>('/auth/profile', () => ok(mockUser))
  registerMockRoute<ApiResult<boolean>, Record<string, never>>('/auth/logout', () => ok(true))
}

function ok<T>(data: T): ApiResult<T> {
  return {
    code: 0,
    message: 'ok',
    data,
  }
}
