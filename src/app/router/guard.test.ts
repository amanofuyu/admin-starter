import type { RouteLocationNormalized } from 'vue-router'

import { describe, expect, it } from 'vitest'

import { resolveAuthGuardRedirect } from './guard'

function createRoute(path: string, query: Record<string, string> = {}) {
  return {
    path,
    fullPath: path,
    query,
    matched: path === '/login'
      ? [{ meta: { public: true } }]
      : [{ meta: {} }],
  } as RouteLocationNormalized
}

describe('auth router guard', () => {
  it('未登录访问受保护路由时跳转到登录页并保留 redirect', () => {
    expect(resolveAuthGuardRedirect(createRoute('/category'), false)).toEqual({
      path: '/login',
      query: {
        redirect: '/category',
      },
    })
  })

  it('已登录访问登录页时跳转到默认首页', () => {
    expect(resolveAuthGuardRedirect(createRoute('/login'), true)).toEqual('/category')
  })

  it('已登录访问受保护路由时放行', () => {
    expect(resolveAuthGuardRedirect(createRoute('/article'), true)).toBe(true)
  })

  it('未登录访问公开路由时放行', () => {
    expect(resolveAuthGuardRedirect(createRoute('/login'), false)).toBe(true)
  })
})
