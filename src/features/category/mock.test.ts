import { beforeEach, describe, expect, it } from 'vitest'

import type { ApiResult, PageResult } from '@/shared/api/contract'

import type { CategoryDto } from './dto'

import { clearMockRoutes, dispatchMockRoute } from '@/shared/api/adapters/mock/router'
import { registerCategoryMockRoutes } from './mock'

describe('category mock', () => {
  beforeEach(() => {
    clearMockRoutes()
    registerCategoryMockRoutes()
  })

  it('支持分页、筛选和排序', async () => {
    const result = await dispatchMockRoute<ApiResult<PageResult<CategoryDto>>>('/category/page', {
      page: 1,
      limit: 2,
      filter: { name: '默认', status: 'enabled' },
      sorter: [{ field: 'sortOrder', order: 'descend' }],
    })

    expect(result.code).toBe(0)
    expect(result.data.list.length).toBeGreaterThan(0)
    expect(result.data.list.every(item => item.name.includes('默认') && item.status === 1)).toBe(true)
  })

  it('支持新增、编辑、删除和状态切换', async () => {
    const created = await dispatchMockRoute<ApiResult<CategoryDto>>('/category/save', {
      name: '新增分类',
      sort_order: 99,
      status: 1,
    })

    expect(created.data.id).toBeGreaterThan(0)
    expect(created.data.name).toBe('新增分类')

    const updated = await dispatchMockRoute<ApiResult<CategoryDto>>('/category/save', {
      ...created.data,
      name: '已编辑分类',
    })
    expect(updated.data.name).toBe('已编辑分类')

    const statusResult = await dispatchMockRoute<ApiResult<CategoryDto>>('/category/update-status', {
      id: created.data.id,
      status: 0,
    })
    expect(statusResult.data.status).toBe(0)

    const deleted = await dispatchMockRoute<ApiResult<boolean>>('/category/delete', {
      id: created.data.id,
    })
    expect(deleted.data).toBe(true)
  })
})
