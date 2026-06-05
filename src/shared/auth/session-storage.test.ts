import { beforeEach, describe, expect, it } from 'vitest'

import type { AuthSession } from './types'

import sessionStorageSource from './session-storage.ts?raw'
import {
  AUTH_SESSION_STORAGE_KEY,
  clearAuthSession,
  getStoredToken,
  readAuthSession,
  writeAuthSession,
} from './session-storage'

const session: AuthSession = {
  token: 'mock-token',
  user: {
    id: 1,
    username: 'admin',
    displayName: '管理员',
    email: 'admin@example.com',
  },
}

describe('auth session storage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('没有本地会话时返回 null', () => {
    expect(readAuthSession()).toBeNull()
    expect(getStoredToken()).toBeNull()
  })

  it('支持保存、读取和清除登录会话', () => {
    writeAuthSession(session)

    expect(readAuthSession()).toEqual(session)
    expect(getStoredToken()).toBe('mock-token')

    clearAuthSession()

    expect(readAuthSession()).toBeNull()
    expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull()
  })

  it('遇到损坏的本地数据时清除并返回 null', () => {
    localStorage.setItem(AUTH_SESSION_STORAGE_KEY, '{broken')

    expect(readAuthSession()).toBeNull()
    expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull()
  })

  it('shared session 存储不反向依赖 feature 模型', () => {
    expect(sessionStorageSource).not.toContain('@/features/auth/model')
  })
})
