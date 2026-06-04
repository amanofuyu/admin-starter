import type { ApiResult, PageParams, PageResult } from '@/shared/api/contract'

import type { CategoryDto, DeleteCategoryPayload, SaveCategoryDtoPayload, UpdateCategoryStatusPayload } from './dto'
import type { CategoryFilter } from './model'

import { createMockTable } from '@/shared/api/adapters/mock/database'
import { registerMockRoute } from '@/shared/api/adapters/mock/router'

const categoryTable = createMockTable<CategoryDto>([
  {
    id: 1,
    name: '默认分类',
    sort_order: 10,
    update_time: '2026-06-04 10:00:00',
    status: 1,
  },
  {
    id: 2,
    name: '系统分类',
    sort_order: 20,
    update_time: '2026-06-04 10:30:00',
    status: 1,
  },
  {
    id: 3,
    name: '停用分类',
    sort_order: 30,
    update_time: '2026-06-04 11:00:00',
    status: 0,
  },
])

export function registerCategoryMockRoutes() {
  categoryTable.reset()

  registerMockRoute<ApiResult<PageResult<CategoryDto>>, PageParams<CategoryFilter>>('/category/page', (payload) => {
    const page = payload?.page ?? 1
    const limit = payload?.limit ?? 10
    const filter = payload?.filter ?? {}
    const sorter = payload?.sorter ?? []
    const start = (page - 1) * limit
    const list = categoryTable
      .list()
      .filter(item => !filter.name || item.name.includes(filter.name))
      .filter(item => !filter.status || item.status === (filter.status === 'enabled' ? 1 : 0))
      .sort((first, second) => {
        const currentSorter = sorter[0]

        if (!currentSorter)
          return first.sort_order - second.sort_order

        const field = mapSorterField(currentSorter.field)
        const direction = currentSorter.order === 'ascend' ? 1 : -1

        return compareValue(first[field], second[field]) * direction
      })

    return ok({
      list: list.slice(start, start + limit),
      total: list.length,
    })
  })

  registerMockRoute<ApiResult<CategoryDto>, SaveCategoryDtoPayload>('/category/save', (payload) => {
    const update_time = nowText()

    if (payload.id) {
      const updated = categoryTable.update(payload.id, {
        name: payload.name,
        sort_order: payload.sort_order,
        status: payload.status,
        update_time,
      })

      if (!updated)
        throw new Error(`Category not found: ${payload.id}`)

      return ok(updated)
    }

    return ok(categoryTable.insert({
      name: payload.name,
      sort_order: payload.sort_order,
      status: payload.status,
      update_time,
    }))
  })

  registerMockRoute<ApiResult<boolean>, DeleteCategoryPayload>('/category/delete', payload => ok(categoryTable.remove(payload.id)))

  registerMockRoute<ApiResult<CategoryDto>, UpdateCategoryStatusPayload>('/category/update-status', (payload) => {
    const updated = categoryTable.update(payload.id, {
      status: payload.status,
      update_time: nowText(),
    })

    if (!updated)
      throw new Error(`Category not found: ${payload.id}`)

    return ok(updated)
  })
}

function ok<T>(data: T): ApiResult<T> {
  return {
    code: 0,
    message: 'ok',
    data,
  }
}

function mapSorterField(field: string): keyof CategoryDto {
  if (field === 'sortOrder')
    return 'sort_order'

  if (field === 'updatedAt')
    return 'update_time'

  if (field === 'status')
    return 'status'

  return 'sort_order'
}

function compareValue(first: string | number, second: string | number) {
  if (first === second)
    return 0

  return first > second ? 1 : -1
}

function nowText() {
  const date = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}
