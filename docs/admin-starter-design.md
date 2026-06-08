# Admin Starter 设计文档

日期：2026-06-03

## 1. 定位

这个 starter 是一个可直接 clone 后修改的后台项目模板，不是框架，也不是脚手架。

第一阶段主要服务两类项目：

- 纯 CRUD 管理后台
- 内容管理 / 运营后台

默认使用 AI 主开，因此模板目标不是“功能最多”，而是让 AI 在稳定约束下快速生成一致、可维护的后台模块。

## 2. 技术栈

- Vue 3
- Vite
- TypeScript
- Vue Router
- Pinia
- Naive UI
- Tailwind CSS
- Axios
- VueUse
- CKEditor 5

不使用 REST 作为默认接口风格。后台接口默认全部通过 POST 函数处理。

## 3. 明确不做的事

当前版本不做以下能力：

- 登录页
- 鉴权
- token 注入
- 路由守卫
- 菜单权限
- 按钮权限
- 多 UI 库适配
- 插件系统
- 代码生成 CLI
- 多布局全量方案

可以保留非常薄的 auth adapter 占位，但默认实现为空。

## 4. 目录结构

推荐结构：

```txt
admin-starter/
  AGENTS.md
  README.md
  package.json
  index.html
  vite.config.ts
  tailwind.config.ts
  postcss.config.js
  tsconfig.json
  eslint.config.js
  src/
    main.ts
    App.vue
    app/
      providers/
      router/
      menu/
      theme/
    pages/
      article/
        list.vue
        detail.vue
      category/
        list.vue
    features/
      article/
        api.ts
        dto.ts
        model.ts
        mapper.ts
        mock.ts
        search.schema.ts
        edit.schema.ts
        columns.ts
        actions.ts
        composables.ts
      category/
        api.ts
        dto.ts
        model.ts
        mapper.ts
        mock.ts
        search.schema.ts
        edit.schema.ts
        columns.ts
        actions.ts
    shared/
      api/
        contract.ts
        data-source.ts
        request.ts
        adapters/
          http-adapter.ts
          mock-adapter.ts
          mock/
            router.ts
            database.ts
            delay.ts
            errors.ts
      http/
      ui/
        schema-form/
        search-form/
        data-table/
        edit-dialog/
        edit-drawer/
        upload-field/
        rich-text-field/
        i18n-copy-table/
        description-table/
      utils/
      composables/
  docs/
    ai/
      project-rules.md
      module-generation.md
      api-contract.md
      ui-patterns.md
    admin-starter-design.md
```

## 5. 分层规则

采用 pages 和 features 分离：

- `pages` 只负责路由页面和业务组合。
- `features` 负责业务模型、接口、mock、mapper、表单 schema、表格列和业务动作。
- `shared` 放跨业务复用能力。

页面层可以做：

- 读取路由参数
- 组合 SearchForm、DataTable、SchemaForm、RichTextField 等 UI
- 调用 feature 暴露的 API 和 actions
- 管理页面局部状态

页面层禁止做：

- 直接访问 DTO
- 直接 import mock
- 写复杂 mapper
- 散写接口协议
- 放跨页面业务规则

## 6. API 契约

默认接口风格是 POST-only，业务模块通过显式函数暴露能力：

```ts
getArticlePage(params)
getArticleDetail(params)
saveArticle(payload)
deleteArticle(payload)
updateArticleStatus(payload)
```

统一分页契约：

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

接口函数统一放在 feature 的 `api.ts` 中。页面不得直接拼请求路径。

## 7. 数据源与 mock 设计

starter 内置两种数据源：

- `mock`：默认数据源，clone 后可直接运行。
- `http`：真实后端数据源。

通过环境变量切换：

```env
VITE_DATA_SOURCE=mock
VITE_API_BASE_URL=https://example.com/api
```

数据源统一暴露：

```ts
export interface DataSource {
  post<TResponse, TPayload = unknown>(url: string, payload?: TPayload): Promise<TResponse>
}
```

mock 不是静态假数据，而是可变内存数据源，至少支持：

- 分页
- 筛选
- 排序
- 详情
- 新增
- 编辑
- 删除
- 状态切换
- 模拟延迟
- 可选错误模拟

当前版本已对登录会话做 localStorage 持久化，key 为 `admin-starter.auth-session`；业务 mock 数据仍保持内存态，不做默认持久化。

## 8. 防腐层规则

参考领域驱动中的防腐层思想：外部接口或 mock 返回 DTO，页面使用 Model，中间通过 Mapper 转换。

每个 feature 至少包含：

- `dto.ts`：接口 / mock 返回结构
- `model.ts`：页面和组件使用结构
- `mapper.ts`：DTO 与 Model 的转换
- `api.ts`：对页面暴露的业务 API
- `mock.ts`：mock endpoint 和内存数据处理

规则：

- 页面不得直接使用 DTO。
- 页面不得直接 import mock。
- mock 必须模拟接口 DTO，不得直接返回页面 Model。
- 后端字段命名、状态值、脏数据兼容都放在 mapper 中处理。

示例：

```ts
export function mapArticleDtoToModel(dto: ArticleDto): Article {
  return {
    id: dto.id,
    title: dto.title,
    status: normalizeArticleStatus(dto.status),
    updatedAt: dto.update_time,
  }
}
```

## 9. UI 组件命名

从现有后台迁移思想，但使用更通用的 starter 命名。本文提到的当前 `/apps/admin` 指
`/home/fuyu/projects/new_blog/apps/admin`，它只是经验来源，不是 starter 的复制目标。

- `BasicForm` -> `SchemaForm`
- `FilterForm` -> `SearchForm`
- `CusTable` -> `DataTable`
- `CusUpload` -> `UploadField`
- `CKeditor5` -> `RichTextField`
- `CopyTable` -> `I18nCopyTable`
- `InfoList` -> `DescriptionTable`

函数式编辑流保留：

- `createEditDialog`
- `createEditDrawer`
- `createAsyncDialog`
- `createAsyncDrawer`

## 10. 核心 UI 能力

### SchemaForm

配置驱动表单，支持：

- input
- textarea
- password
- number
- select
- date / datetime
- radio
- checkbox
- cascader
- upload
- rich-text
- custom render

必须暴露：

- `validate()`
- `getFormValue()`
- `resetFields()`
- `setField(path, value)`

### SearchForm

基于 SchemaForm，默认所有字段非必填。

支持：

- 筛选
- 重置
- 快捷筛选
- 额外操作按钮
- 将表单值转换为统一 filter payload

### DataTable

远程数据表格，必须支持：

- POST-only request
- 分页
- loading
- reload
- filter
- sorter
- selection
- action column
- scroll-x 自动或显式配置

排序和筛选必须进入 request payload，不只停留在 UI 状态。

### EditDialog / EditDrawer

函数式打开编辑表单，支持：

- 异步提交
- loading
- 提交时禁止关闭
- 成功 resolve
- 取消 reject 或返回可识别状态
- before / after form content 插槽

### UploadField

上传组件不绑定具体业务接口。

统一上传结果：

```ts
export interface UploadResult {
  url: string
  alt?: string
}
```

普通图片上传和 CKEditor 图片上传都应该复用同一个上传服务。

### RichTextField

内置 CKEditor 5，保留现有后台中通用编辑能力，但去掉 blog/preview 耦合。

保留：

- v-model:value
- defaultValue
- getContent
- clearContent
- addContent
- 图片
- 表格
- 链接
- 源码编辑
- HTML support
- Office / Markdown 粘贴

移除：

- preview 包依赖
- big-btn CTA 业务组件
- 插入 CTA 按钮动作
- customComponent.renderer 中的业务硬编码
- wordCount console.log

保留 custom component 扩展点，但 starter 默认不注册业务组件。

### I18nCopyTable

用于内容运营场景的多语言文案编辑。

支持：

- 语言列表
- 必填语言
- 一键翻译入口
- 多列文案
- validate
- getData

第一版可使用 mock 翻译服务，真实项目替换 feature API 即可。

## 11. Demo 模块

第一版至少内置两个 demo。

### demo category

覆盖普通 CRUD：

- 列表
- 搜索
- 新增
- 编辑
- 删除
- 状态切换

### demo article

覆盖内容运营：

- 列表
- 搜索
- 新增
- 编辑
- 详情
- 封面图上传
- 富文本内容
- SEO 字段
- 多语言文案
- 发布 / 下线状态

## 12. AI 约束文档

模板必须内置：

```txt
AGENTS.md
docs/ai/project-rules.md
docs/ai/module-generation.md
docs/ai/api-contract.md
docs/ai/ui-patterns.md
```

AGENTS.md 放最高优先级规则：

1. 默认使用 Vue 3 Composition API + TypeScript。
2. UI 使用 Naive UI，布局和细节样式使用 Tailwind。
3. 后台接口默认全部使用 POST，不使用 REST 风格路径设计。
4. 页面只负责组合业务，业务逻辑放在 features。
5. 新增业务模块必须优先复制 demo 模块结构。
6. 列表页必须使用 SearchForm + DataTable。
7. 新增 / 编辑必须优先使用 EditDialog 或 EditDrawer。
8. 页面不得直接使用 DTO，必须通过 mapper 转为 model。
9. 页面不得直接 import mock。
10. mock 必须模拟接口 DTO，不得直接返回页面 model。
11. 不要引入鉴权逻辑，除非用户明确要求。
12. 不要新增全局状态，除非跨页面共享确实必要。
13. 有时效性信息和新依赖版本必须联网确认。
14. 在 WSL/nvm 环境中运行 Node 相关命令前，先显式加载 nvm：`export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"`。
15. 文档和注释都用中文书写。

## 13. 实施顺序建议

### v0.1 CRUD 基座

- 独立项目初始化
- Naive UI + Tailwind + Vite 配置
- app providers
- router / menu
- POST-only data source
- 可变 mock router
- SchemaForm
- SearchForm
- DataTable
- EditDialog / EditDrawer
- demo category
- AI docs 初版

### v0.2 内容运营能力

- UploadField
- RichTextField with CKEditor
- I18nCopyTable
- demo article
- 内容详情页
- 发布状态动作

### v0.3 团队内部可用

- README 完善
- 代码规范完善
- 示例扩充
- 可选 auth adapter 示例
- 常见生成任务说明
- 模块生成 checklist

## 14. 实施风险与约束

### 依赖版本

安装或调整依赖前必须联网查询当前版本。查询后不要把 `latest` 直接写进 `package.json`，
应写入确认过的明确版本号或明确的 semver 范围，保证 starter 可复现。

### mock 注册入口

feature 的 `mock.ts` 负责注册本业务的 mock endpoint，但 starter 必须提供统一注册入口，
例如 `src/features/register-mocks.ts` 或 `src/shared/api/adapters/mock/bootstrap.ts`。
否则 mock adapter 初始化后可能找不到业务路由。

### Pinia 使用边界

如果 v0.1 不需要跨页面状态，可以先不使用 Pinia。若保留 Pinia 依赖，则必须在应用入口
明确 `createPinia()` 并安装，避免依赖存在但模板没有实际接入。

### CKEditor 实施风险

`RichTextField` 是 v0.2 中风险最高的组件。实现前必须确认 CKEditor 相关包的最新版本、
插件可用性、构建方式和授权边界。Office / Markdown 粘贴、源码编辑、HTML support
和 custom component 扩展点应单独验收，不要在 v0.1 中提前引入。

## 15. 设计取舍

不选择直接 fork 当前 `/home/fuyu/projects/new_blog/apps/admin`，因为它包含博客业务、
preview 包、特定上传协议、登录/token/路由守卫和目标 App 主题耦合。

不选择 Vben / Soybean / Fantastic Admin 全量二改，因为成熟模板功能多、抽象重，AI 主开时容易在错误层级修改。

推荐做法是：吸收当前后台的 CRUD 经验，参考成熟后台项目的工程组织，但重建一个更窄、更清楚、更适合 AI 生成的 starter。
