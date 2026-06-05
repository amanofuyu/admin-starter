# API 契约

本项目业务接口统一走 POST-only。API 契约的核心目标是把接口结构、页面结构和 mock 结构分开，避免页面偶然依赖后端字段。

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
- 页面不得直接 import DTO，也不得直接处理 DTO 字段。
- API 文件只暴露页面需要的业务函数，不把 `DataSource` 暴露给页面。

Category 示例：

- DTO：`sort_order`、`update_time`、`status: 0 | 1`
- Model：`sortOrder`、`updatedAt`、`status: 'enabled' | 'disabled'`

Article 示例：

- DTO：`cover_url`、`seo_title`、`seo_description`、`content_html`、`i18n_copy`、`sort_order`、`update_time`、`status: 0 | 1`
- Model：`coverUrl`、`seoTitle`、`seoDescription`、`contentHtml`、`i18nCopy`、`sortOrder`、`updatedAt`、`status: 'draft' | 'published'`
- API：只暴露 `getArticlePage()`、`getArticleDetail()`、`saveArticle()`、`deleteArticle()`、`updateArticleStatus()`。

## API 文件规则

业务 API 文件应遵循：

- 函数名面向页面语义，例如 `getArticlePage()`、`saveArticle()`。
- 内部 URL 只在 feature API 中出现，不散落到页面。
- 请求 payload 使用页面所需参数，再在 API 或 mapper 中转换为后端需要的形状。
- 响应先解包 `ApiResult<T>`，再通过 mapper 转成 Model。
- 不新增 GET、PUT、PATCH、DELETE 风格业务函数。

## Mock 规则

- Mock route 必须 POST-only。
- Mock 返回 DTO 形状，不返回 Model。
- Mock 分页、筛选、排序和状态流转应有单测。
- 新增 mock 后必须在 `src/features/register-mocks.ts` 注册。
- 未注册的 mock route 必须抛出 `Mock route not registered: <url>`。

## 字段变更顺序

新增或修改字段时按以下顺序处理：

1. 更新 DTO。
2. 更新 Model。
3. 更新 mapper 和 mapper 单测。
4. 更新 API payload 或响应处理。
5. 更新 mock 和 mock 单测。
6. 更新 schema、columns、actions。
7. 更新页面组合。
8. 运行相关验证。
