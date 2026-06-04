import { describe, expect, it } from 'vitest'

import { mapArticleDtoToModel, mapArticleFormToSavePayload, mapArticleStatusToDto } from './mapper'

describe('article mapper', () => {
  it('转换字段命名、状态、封面、SEO、富文本和多语言文案', () => {
    expect(mapArticleDtoToModel({
      id: 1,
      title: '内容运营文章',
      category: '默认分类',
      cover_url: 'https://cdn.example.com/cover.png',
      summary: '摘要',
      seo_title: 'SEO 标题',
      seo_description: 'SEO 描述',
      content_html: '<p>正文</p>',
      i18n_copy: {
        'zh-CN': { title: '中文标题', summary: '中文摘要' },
        'en-US': { title: 'English title', summary: 'English summary' },
      },
      sort_order: 10,
      update_time: '2026-06-04 12:00:00',
      status: 1,
    })).toEqual({
      id: 1,
      title: '内容运营文章',
      category: '默认分类',
      coverUrl: 'https://cdn.example.com/cover.png',
      summary: '摘要',
      seoTitle: 'SEO 标题',
      seoDescription: 'SEO 描述',
      contentHtml: '<p>正文</p>',
      i18nCopy: {
        'zh-CN': { title: '中文标题', summary: '中文摘要' },
        'en-US': { title: 'English title', summary: 'English summary' },
      },
      sortOrder: 10,
      updatedAt: '2026-06-04 12:00:00',
      status: 'published',
    })
  })

  it('把表单 model 转成保存 DTO payload', () => {
    expect(mapArticleFormToSavePayload({
      id: 2,
      title: '草稿文章',
      category: '系统分类',
      coverUrl: 'https://cdn.example.com/draft.png',
      summary: '草稿摘要',
      seoTitle: '草稿 SEO',
      seoDescription: '草稿描述',
      contentHtml: '<p>草稿</p>',
      i18nCopy: {
        'zh-CN': { title: '草稿', summary: '摘要' },
      },
      sortOrder: 20,
      status: 'draft',
    })).toEqual({
      id: 2,
      title: '草稿文章',
      category: '系统分类',
      cover_url: 'https://cdn.example.com/draft.png',
      summary: '草稿摘要',
      seo_title: '草稿 SEO',
      seo_description: '草稿描述',
      content_html: '<p>草稿</p>',
      i18n_copy: {
        'zh-CN': { title: '草稿', summary: '摘要' },
      },
      sort_order: 20,
      status: 0,
    })
    expect(mapArticleStatusToDto('published')).toBe(1)
    expect(mapArticleStatusToDto('draft')).toBe(0)
  })
})
