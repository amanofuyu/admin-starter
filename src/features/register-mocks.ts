import { registerAuthMockRoutes } from '@/features/auth/mock'
import { registerCategoryMockRoutes } from '@/features/category/mock'
import { registerArticleMockRoutes } from '@/features/article/mock'

export function registerMocks() {
  registerAuthMockRoutes()
  registerCategoryMockRoutes()
  registerArticleMockRoutes()
}
