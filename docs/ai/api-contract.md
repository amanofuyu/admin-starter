# API 契约

## POST-only

业务模块不得暴露 REST 风格数据源方法。统一通过 `DataSource.post<TResponse, TPayload>()` 请求接口。

```ts
export interface DataSource {
  post<TResponse, TPayload = unknown>(url: string, payload?: TPayload): Promise<TResponse>
}
```

## 分页契约

```ts
export interface PageParams<TFilter = Record<string, unknown>> {
  page: number
  limit: number
  filter?: TFilter
  sorter?: Array<{
    field: string
    order: 'ascend' | 'descend'
  }>
}

export interface PageResult<T> {
  list: T[]
  total: number
}

export interface ApiResult<T> {
  code: number
  message: string
  data: T
}
```

## DTO、Model 和 Mapper

- DTO 表示接口或 mock 返回结构，字段名可以保留后端风格。
- Model 表示页面和组件使用结构，字段名使用前端风格。
- Mapper 负责字段名、状态值和兼容逻辑转换。
- mock 返回 DTO，不返回 Model。

Category 示例：

- DTO：`sort_order`、`update_time`、`status: 0 | 1`
- Model：`sortOrder`、`updatedAt`、`status: 'enabled' | 'disabled'`

Article 示例：

- DTO：`cover_url`、`seo_title`、`seo_description`、`content_html`、`i18n_copy`、`sort_order`、`update_time`、`status: 0 | 1`
- Model：`coverUrl`、`seoTitle`、`seoDescription`、`contentHtml`、`i18nCopy`、`sortOrder`、`updatedAt`、`status: 'draft' | 'published'`
- API：只暴露 `getArticlePage()`、`getArticleDetail()`、`saveArticle()`、`deleteArticle()`、`updateArticleStatus()`。
