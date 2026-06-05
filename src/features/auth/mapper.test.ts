import { describe, expect, it } from 'vitest'

import {
  mapAuthUserDtoToModel,
  mapLoginResultDtoToSession,
} from './mapper'

describe('auth mapper', () => {
  it('把用户 DTO 转成页面模型', () => {
    expect(mapAuthUserDtoToModel({
      id: 1,
      username: 'admin',
      display_name: '管理员',
      email: 'admin@example.com',
    })).toEqual({
      id: 1,
      username: 'admin',
      displayName: '管理员',
      email: 'admin@example.com',
    })
  })

  it('把登录返回 DTO 转成会话模型', () => {
    expect(mapLoginResultDtoToSession({
      token: 'mock-token',
      user: {
        id: 1,
        username: 'admin',
        display_name: '管理员',
      },
    })).toEqual({
      token: 'mock-token',
      user: {
        id: 1,
        username: 'admin',
        displayName: '管理员',
      },
    })
  })
})
