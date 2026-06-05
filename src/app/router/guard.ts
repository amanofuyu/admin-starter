import type { RouteLocationNormalized } from 'vue-router'

export function resolveAuthGuardRedirect(to: RouteLocationNormalized, isAuthenticated: boolean) {
  const isPublicRoute = to.matched.some(record => record.meta.public === true)

  if (isPublicRoute && isAuthenticated)
    return '/category'

  if (!isPublicRoute && !isAuthenticated) {
    return {
      path: '/login',
      query: {
        redirect: to.fullPath,
      },
    }
  }

  return true
}
