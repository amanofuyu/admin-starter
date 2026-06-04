import type { ApiResult, PageParams, PageResult } from '@/shared/api/contract'

import type { ArticleDetailPayload, ArticleDto, DeleteArticlePayload, SaveArticleDtoPayload, UpdateArticleStatusPayload } from './dto'
import type { ArticleFilter } from './model'

import { createMockTable } from '@/shared/api/adapters/mock/database'
import { registerMockRoute } from '@/shared/api/adapters/mock/router'

const initialArticles: ArticleDto[] = [
  {
    id: 1,
    title: '内容运营文章',
    category: '默认分类',
    cover_url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=960&q=80',
    summary: '用于演示富文本、SEO 和多语言文案的内容运营文章。',
    seo_title: '内容运营文章 SEO 标题',
    seo_description: '内容运营文章 SEO 描述',
    content_html: '<h2>内容运营能力</h2><p>这里展示富文本正文、表格、图片和链接等内容形态。</p>',
    i18n_copy: {
      'zh-CN': { title: '内容运营文章', summary: '中文摘要' },
      'en-US': { title: 'Content operations article', summary: 'English summary' },
    },
    sort_order: 10,
    update_time: '2026-06-04 12:00:00',
    status: 1,
  },
  {
    id: 2,
    title: '草稿文章',
    category: '系统分类',
    cover_url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=960&q=80',
    summary: '用于演示草稿状态和下线流程。',
    seo_title: '草稿文章 SEO 标题',
    seo_description: '草稿文章 SEO 描述',
    content_html: '<p>这是一篇尚未发布的草稿。</p>',
    i18n_copy: {
      'zh-CN': { title: '草稿文章', summary: '草稿中文摘要' },
      'en-US': { title: 'Draft article', summary: 'Draft English summary' },
    },
    sort_order: 20,
    update_time: '2026-06-04 11:30:00',
    status: 0,
  },
]

const articleTable = createMockTable<ArticleDto>(initialArticles)

export function registerArticleMockRoutes() {
  articleTable.reset()

  registerMockRoute<ApiResult<PageResult<ArticleDto>>, PageParams<ArticleFilter>>('/article/page', (payload) => {
    const page = payload?.page ?? 1
    const limit = payload?.limit ?? 10
    const filter = payload?.filter ?? {}
    const sorter = payload?.sorter ?? []
    const start = (page - 1) * limit
    const list = articleTable
      .list()
      .filter(item => !filter.keyword || item.title.includes(filter.keyword) || item.summary.includes(filter.keyword))
      .filter(item => !filter.category || item.category === filter.category)
      .filter(item => !filter.status || item.status === (filter.status === 'published' ? 1 : 0))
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

  registerMockRoute<ApiResult<ArticleDto>, ArticleDetailPayload>('/article/detail', (payload) => {
    const article = articleTable.find(payload.id)

    if (!article)
      throw new Error(`Article not found: ${payload.id}`)

    return ok(article)
  })

  registerMockRoute<ApiResult<ArticleDto>, SaveArticleDtoPayload>('/article/save', (payload) => {
    const update_time = nowText()

    if (payload.id) {
      const updated = articleTable.update(payload.id, {
        title: payload.title,
        category: payload.category,
        cover_url: payload.cover_url,
        summary: payload.summary,
        seo_title: payload.seo_title,
        seo_description: payload.seo_description,
        content_html: payload.content_html,
        i18n_copy: payload.i18n_copy,
        sort_order: payload.sort_order,
        status: payload.status,
        update_time,
      })

      if (!updated)
        throw new Error(`Article not found: ${payload.id}`)

      return ok(updated)
    }

    return ok(articleTable.insert({
      title: payload.title,
      category: payload.category,
      cover_url: payload.cover_url,
      summary: payload.summary,
      seo_title: payload.seo_title,
      seo_description: payload.seo_description,
      content_html: payload.content_html,
      i18n_copy: payload.i18n_copy,
      sort_order: payload.sort_order,
      status: payload.status,
      update_time,
    }))
  })

  registerMockRoute<ApiResult<boolean>, DeleteArticlePayload>('/article/delete', payload => ok(articleTable.remove(payload.id)))

  registerMockRoute<ApiResult<ArticleDto>, UpdateArticleStatusPayload>('/article/update-status', (payload) => {
    const updated = articleTable.update(payload.id, {
      status: payload.status,
      update_time: nowText(),
    })

    if (!updated)
      throw new Error(`Article not found: ${payload.id}`)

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

function mapSorterField(field: string): 'update_time' | 'status' | 'sort_order' {
  if (field === 'updatedAt')
    return 'update_time'

  if (field === 'status')
    return 'status'

  if (field === 'sortOrder')
    return 'sort_order'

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
