import { beforeEach, describe, expect, it } from 'vitest'

import type { ApiResult, PageResult } from '@/shared/api/contract'

import type { ArticleDto } from './dto'

import { clearMockRoutes, dispatchMockRoute } from '@/shared/api/adapters/mock/router'
import { registerArticleMockRoutes } from './mock'

describe('article mock', () => {
  beforeEach(() => {
    clearMockRoutes()
    registerArticleMockRoutes()
  })

  it('支持分页、搜索和详情', async () => {
    const page = await dispatchMockRoute<ApiResult<PageResult<ArticleDto>>>('/article/page', {
      page: 1,
      limit: 10,
      filter: { keyword: '运营', status: 'published' },
      sorter: [{ field: 'updatedAt', order: 'descend' }],
    })

    expect(page.code).toBe(0)
    expect(page.data.list.length).toBeGreaterThan(0)
    expect(page.data.list.every(item => item.title.includes('运营') && item.status === 1)).toBe(true)

    const detail = await dispatchMockRoute<ApiResult<ArticleDto>>('/article/detail', {
      id: page.data.list[0].id,
    })

    expect(detail.data.content_html).toContain('<')
    expect(detail.data.i18n_copy['zh-CN'].title).toBeTruthy()
  })

  it('支持新增、编辑、发布、下线和删除', async () => {
    const created = await dispatchMockRoute<ApiResult<ArticleDto>>('/article/save', {
      title: '新增文章',
      category: '默认分类',
      cover_url: 'https://cdn.example.com/new.png',
      summary: '新增摘要',
      seo_title: '新增 SEO',
      seo_description: '新增描述',
      content_html: '<p>新增正文</p>',
      i18n_copy: {
        'zh-CN': { title: '新增文章', summary: '新增摘要' },
      },
      sort_order: 30,
      status: 0,
    })

    expect(created.data.id).toBeGreaterThan(0)
    expect(created.data.status).toBe(0)

    const updated = await dispatchMockRoute<ApiResult<ArticleDto>>('/article/save', {
      ...created.data,
      title: '已编辑文章',
    })
    expect(updated.data.title).toBe('已编辑文章')

    const published = await dispatchMockRoute<ApiResult<ArticleDto>>('/article/update-status', {
      id: created.data.id,
      status: 1,
    })
    expect(published.data.status).toBe(1)

    const drafted = await dispatchMockRoute<ApiResult<ArticleDto>>('/article/update-status', {
      id: created.data.id,
      status: 0,
    })
    expect(drafted.data.status).toBe(0)

    const deleted = await dispatchMockRoute<ApiResult<boolean>>('/article/delete', {
      id: created.data.id,
    })
    expect(deleted.data).toBe(true)
  })
})
