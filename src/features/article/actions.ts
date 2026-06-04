import type { Article } from './model'

export function getNextArticleStatus(article: Article): Article['status'] {
  return article.status === 'published' ? 'draft' : 'published'
}

export function getArticleStatusText(status: Article['status']) {
  return status === 'published' ? '已发布' : '草稿'
}
