import type { ApiResult } from '@/shared/api/contract'

import type { AuthUserDto, LoginPayload, LoginResultDto } from './dto'
import type { AuthSession, AuthUser } from './model'

import { dataSource } from '@/shared/api/request'
import { unwrapApiResult } from '@/shared/api/contract'
import { mapAuthUserDtoToModel, mapLoginResultDtoToSession } from './mapper'

export async function login(payload: LoginPayload): Promise<AuthSession> {
  const result = await dataSource.post<ApiResult<LoginResultDto>, LoginPayload>('/auth/login', payload)

  return mapLoginResultDtoToSession(unwrapApiResult<LoginResultDto>(result))
}

export async function getAuthProfile(): Promise<AuthUser> {
  const result = await dataSource.post<ApiResult<AuthUserDto>, Record<string, never>>('/auth/profile', {})

  return mapAuthUserDtoToModel(unwrapApiResult<AuthUserDto>(result))
}

export async function logout(): Promise<boolean> {
  const result = await dataSource.post<ApiResult<boolean>, Record<string, never>>('/auth/logout', {})

  return unwrapApiResult<boolean>(result)
}
