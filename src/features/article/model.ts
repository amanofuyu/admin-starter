import type { UploadValue } from '@/shared/ui/upload-field/types'

export type ArticleStatus = 'draft' | 'published'

export interface ArticleI18nCopy {
  [languageCode: string]: {
    title: string
    summary: string
  }
}

export interface Article {
  id: number
  title: string
  category: string
  coverUrl: string
  summary: string
  seoTitle: string
  seoDescription: string
  contentHtml: string
  i18nCopy: ArticleI18nCopy
  sortOrder: number
  updatedAt: string
  status: ArticleStatus
}

export interface ArticleFilter extends Record<string, unknown> {
  keyword?: string
  category?: string
  status?: ArticleStatus
}

export interface ArticleForm {
  id?: number
  title: string
  category: string
  coverUrl: string
  summary: string
  seoTitle: string
  seoDescription: string
  contentHtml: string
  i18nCopy: ArticleI18nCopy
  sortOrder: number
  status: ArticleStatus
}

export interface ArticleEditFormValue extends Record<string, unknown> {
  id?: number
  title: string
  category: string
  cover: UploadValue | null
  summary: string
  seoTitle: string
  seoDescription: string
  contentHtml: string
  i18nCopy: ArticleI18nCopy
  sortOrder: number
  status: ArticleStatus
}
