import type { ApiResult, PageParams, PageResult } from '@/shared/api/contract'

import type { ArticleDetailPayload, ArticleDto, DeleteArticlePayload, UpdateArticleStatusPayload } from './dto'
import type { Article, ArticleFilter, ArticleForm } from './model'

import { dataSource } from '@/shared/api/request'
import { mapArticleDtoToModel, mapArticleFormToSavePayload, mapArticleStatusToDto } from './mapper'

export async function getArticlePage(params: PageParams<ArticleFilter>): Promise<PageResult<Article>> {
  const result = await dataSource.post<ApiResult<PageResult<ArticleDto>>, PageParams<ArticleFilter>>('/article/page', params)

  return {
    list: result.data.list.map(mapArticleDtoToModel),
    total: result.data.total,
  }
}

export async function getArticleDetail(payload: ArticleDetailPayload): Promise<Article> {
  const result = await dataSource.post<ApiResult<ArticleDto>, ArticleDetailPayload>('/article/detail', payload)

  return mapArticleDtoToModel(result.data)
}

export async function saveArticle(form: ArticleForm): Promise<Article> {
  const result = await dataSource.post<ApiResult<ArticleDto>, ReturnType<typeof mapArticleFormToSavePayload>>(
    '/article/save',
    mapArticleFormToSavePayload(form),
  )

  return mapArticleDtoToModel(result.data)
}

export async function deleteArticle(payload: DeleteArticlePayload): Promise<boolean> {
  const result = await dataSource.post<ApiResult<boolean>, DeleteArticlePayload>('/article/delete', payload)

  return result.data
}

export async function updateArticleStatus(payload: { id: number, status: Article['status'] }): Promise<Article> {
  const result = await dataSource.post<ApiResult<ArticleDto>, UpdateArticleStatusPayload>('/article/update-status', {
    id: payload.id,
    status: mapArticleStatusToDto(payload.status),
  })

  return mapArticleDtoToModel(result.data)
}
