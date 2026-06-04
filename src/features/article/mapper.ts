import type { ArticleDto, SaveArticleDtoPayload } from './dto'
import type { Article, ArticleForm, ArticleStatus } from './model'

export function mapArticleDtoToModel(dto: ArticleDto): Article {
  return {
    id: dto.id,
    title: dto.title,
    category: dto.category,
    coverUrl: dto.cover_url,
    summary: dto.summary,
    seoTitle: dto.seo_title,
    seoDescription: dto.seo_description,
    contentHtml: dto.content_html,
    i18nCopy: cloneI18nCopy(dto.i18n_copy),
    sortOrder: dto.sort_order,
    updatedAt: dto.update_time,
    status: dto.status === 1 ? 'published' : 'draft',
  }
}

export function mapArticleFormToSavePayload(form: ArticleForm): SaveArticleDtoPayload {
  return {
    id: form.id,
    title: form.title,
    category: form.category,
    cover_url: form.coverUrl,
    summary: form.summary,
    seo_title: form.seoTitle,
    seo_description: form.seoDescription,
    content_html: form.contentHtml,
    i18n_copy: cloneI18nCopy(form.i18nCopy),
    sort_order: form.sortOrder,
    status: mapArticleStatusToDto(form.status),
  }
}

export function mapArticleStatusToDto(status: ArticleStatus): 0 | 1 {
  return status === 'published' ? 1 : 0
}

function cloneI18nCopy<T extends Record<string, { title: string, summary: string }>>(copy: T): T {
  return Object.entries(copy).reduce<T>((result, [language, value]) => {
    result[language as keyof T] = { ...value } as T[keyof T]
    return result
  }, {} as T)
}
