import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ApiBusinessError } from '@/shared/api/contract'
import { dataSource } from '@/shared/api/request'

import { getCategoryPage, saveCategory } from './api'

vi.mock('@/shared/api/request', () => ({
  dataSource: {
    post: vi.fn(),
  },
}))

const post = vi.mocked(dataSource.post)

describe('category api', () => {
  beforeEach(() => {
    post.mockReset()
  })

  it('分页接口解包 ApiResult 并返回页面模型', async () => {
    post.mockResolvedValue({
      code: 0,
      message: 'ok',
      data: {
        list: [
          {
            id: 1,
            name: '默认分类',
            sort_order: 10,
            update_time: '2026-06-04 12:00:00',
            status: 1,
          },
        ],
        total: 1,
      },
    })

    await expect(getCategoryPage({
      page: 1,
      limit: 10,
    })).resolves.toEqual({
      list: [
        {
          id: 1,
          name: '默认分类',
          sortOrder: 10,
          updatedAt: '2026-06-04 12:00:00',
          status: 'enabled',
        },
      ],
      total: 1,
    })
  })

  it('业务错误不会被当成保存成功', async () => {
    post.mockResolvedValue({
      code: 1001,
      message: '分类名称已存在',
      data: null,
    })

    await expect(saveCategory({
      name: '默认分类',
      sortOrder: 10,
      status: 'enabled',
    })).rejects.toBeInstanceOf(ApiBusinessError)
  })
})
