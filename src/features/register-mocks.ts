import { registerCategoryMockRoutes } from '@/features/category/mock'
import { registerArticleMockRoutes } from '@/features/article/mock'

export function registerMocks() {
  registerCategoryMockRoutes()
  registerArticleMockRoutes()
}
