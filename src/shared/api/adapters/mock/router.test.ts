import { beforeEach, describe, expect, it } from 'vitest'

import { clearMockRoutes, dispatchMockRoute, registerMockRoute } from './router'

describe('mock router', () => {
  beforeEach(() => {
    clearMockRoutes()
  })

  it('分发已注册的 POST mock route', async () => {
    registerMockRoute('/demo/save', async payload => ({
      received: payload,
    }))

    await expect(dispatchMockRoute('/demo/save', { name: '分类' })).resolves.toEqual({
      received: { name: '分类' },
    })
  })

  it('未注册 route 时抛出包含 URL 的错误', async () => {
    await expect(dispatchMockRoute('/missing', {})).rejects.toThrow('Mock route not registered: /missing')
  })
})
