export interface ArticleI18nCopyDto {
  [languageCode: string]: {
    title: string
    summary: string
  }
}

export interface ArticleDto {
  id: number
  title: string
  category: string
  cover_url: string
  summary: string
  seo_title: string
  seo_description: string
  content_html: string
  i18n_copy: ArticleI18nCopyDto
  sort_order: number
  update_time: string
  status: 0 | 1
}

export interface SaveArticleDtoPayload {
  id?: number
  title: string
  category: string
  cover_url: string
  summary: string
  seo_title: string
  seo_description: string
  content_html: string
  i18n_copy: ArticleI18nCopyDto
  sort_order: number
  status: 0 | 1
}

export interface ArticleDetailPayload {
  id: number
}

export interface DeleteArticlePayload {
  id: number
}

export interface UpdateArticleStatusPayload {
  id: number
  status: 0 | 1
}
