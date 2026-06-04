import type { ApiResult, PageParams, PageResult } from '@/shared/api/contract'

import type { CategoryDto, DeleteCategoryPayload, UpdateCategoryStatusPayload } from './dto'
import type { Category, CategoryFilter, CategoryForm } from './model'

import { dataSource } from '@/shared/api/request'
import { mapCategoryDtoToModel, mapCategoryFormToSavePayload, mapModelStatusToDto } from './mapper'

export async function getCategoryPage(params: PageParams<CategoryFilter>): Promise<PageResult<Category>> {
  const result = await dataSource.post<ApiResult<PageResult<CategoryDto>>, PageParams<CategoryFilter>>('/category/page', params)

  return {
    list: result.data.list.map(mapCategoryDtoToModel),
    total: result.data.total,
  }
}

export async function saveCategory(form: CategoryForm): Promise<Category> {
  const result = await dataSource.post<ApiResult<CategoryDto>, ReturnType<typeof mapCategoryFormToSavePayload>>(
    '/category/save',
    mapCategoryFormToSavePayload(form),
  )

  return mapCategoryDtoToModel(result.data)
}

export async function deleteCategory(payload: DeleteCategoryPayload): Promise<boolean> {
  const result = await dataSource.post<ApiResult<boolean>, DeleteCategoryPayload>('/category/delete', payload)

  return result.data
}

export async function updateCategoryStatus(payload: { id: number, status: Category['status'] }): Promise<Category> {
  const result = await dataSource.post<ApiResult<CategoryDto>, UpdateCategoryStatusPayload>('/category/update-status', {
    id: payload.id,
    status: mapModelStatusToDto(payload.status),
  })

  return mapCategoryDtoToModel(result.data)
}
