# Admin Starter 分阶段开发计划

> **历史记录：** 本文件记录 2026-06-04 的阶段性执行计划，保留用于追溯早期实现背景，不再作为当前规则来源。当前项目规则以 `AGENTS.md`、`docs/ai` 和 `docs/adr` 为准。

> **给 agentic worker 的要求：** 执行本计划时必须按阶段推进。推荐使用
> `superpowers:subagent-driven-development`，或使用 `superpowers:executing-plans`。
> 每个任务使用 checkbox（`- [ ]`）跟踪。进入下一阶段前，必须完成当前阶段的自动验证和人工验收。

**目标：** 从空项目构建一个可 clone、可运行、可扩展的 Vue 3 后台 starter。当前执行范围为 v0.1 CRUD 基座，覆盖项目壳、应用基础设施、POST-only 数据源、mock、通用 CRUD UI 和 Category CRUD 示例。

**架构：** 项目采用 `pages / features / shared` 分层。`pages` 只组合页面；`features` 管理业务模型、API、mapper、mock、schema、columns 和 actions；`shared` 管理数据源、通用 UI、工具函数和 composables。

**技术栈：** Vue 3、Vite、TypeScript、Vue Router、Pinia、Naive UI、Tailwind CSS、Axios、VueUse、Vitest、Vue Test Utils、ESLint。CKEditor 5 属于 v0.2 内容运营能力，v0.1 不引入。

---

## 全局规则

- 在 WSL/nvm 环境中运行任何 Node 命令前，必须先执行：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
```

- 安装或调整依赖前必须联网查询最新版本，确认后写入明确版本号或明确 semver 范围，不提交 `"latest"`。
- 包管理器统一使用 `pnpm`。不得使用 `npm install`、`npm run` 或 `npx` 作为项目命令。
- 后台接口默认 POST-only，不把 REST 路径作为主要契约。
- v0.1/v0.2 不做登录、鉴权、token 注入、路由守卫、菜单权限或按钮权限。
- v0.1 只交付 CRUD 基座，不实现 Article、CKEditor、Upload、I18nCopyTable、DescriptionTable 等内容运营能力。
- 页面不得直接 import DTO 或 mock。
- mock 必须返回 DTO 形状的数据，页面只使用 mapper 转换后的 model。
- 文档和注释都用中文书写。
- `/home/fuyu/projects/new_blog/apps/admin` 只作为现有后台经验来源，不作为复制目标。
- `/home/fuyu/projects/new_blog/apps/admin` 只借鉴通用组件和工具思路，不复制 blog 业务代码。
- 品牌配置统一放在 `src/app/config/branding.ts`，包含系统名称、Logo 配置和主色配置。

## 当前执行口径

- 本轮只实现 v0.1：P0、P1、P2、P3、P4，以及 P7.1 中 CRUD 相关文档。
- 执行前初始化 Git 仓库，并在每个阶段完成验证后提交。
- 推荐提交顺序：
  - `docs: 修正 v0.1 开发计划`
  - `chore: 初始化 vue 后台项目壳`
  - `feat: 接入应用基础设施`
  - `feat: 添加 post-only 数据源和 mock`
  - `feat: 添加通用 crud ui 基元`
  - `feat: 添加 category crud 示例`
  - `docs: 完善 crud 基座 ai 文档`

## 阶段总览

| 阶段 | 名称 | 目标 | 进入下一阶段的条件 |
| --- | --- | --- | --- |
| P0 | 项目壳和规范 | 项目可安装、可构建，基础目录和 AI 规则清楚 | `pnpm run build` 至少通过基础壳构建 |
| P1 | 应用基础设施 | Provider、Router、Pinia、主题和布局可用 | `/category`、`/article`、`/article/:id` 可访问 |
| P2 | POST-only 数据源和 mock | mock/http 数据源可切换，mock endpoint 有统一注册入口 | 数据源单测通过，未注册 mock 会明确报错 |
| P3 | 通用 CRUD UI 基元 | SchemaForm、SearchForm、DataTable、EditDialog/EditDrawer 可用 | 组件测试通过，request payload 可验证 |
| P4 | Category CRUD demo | 普通 CRUD 模块完整跑通 | `/category` 可搜索、新增、编辑、删除、切换状态 |
| P5 | 内容运营 UI 基元 | UploadField、RichTextField、I18nCopyTable、DescriptionTable 可用 | 组件测试和构建通过 |
| P6 | Article 内容运营 demo | 内容管理模块完整跑通 | `/article` 和 `/article/:id` 可完成内容工作流 |
| P7 | 文档、质量和发布准备 | README、AI 文档、验证脚本和最终验收完整 | lint/test/build 全部通过，人工验收通过 |

---

## P0 项目壳和规范

### 任务 P0.1：确认依赖版本

**产出：**
- 不创建文件，只记录依赖版本并用于后续 `package.json`。

- [ ] 运行依赖查询命令：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm view vue vite typescript vue-router pinia naive-ui tailwindcss axios @vueuse/core @ckeditor/ckeditor5-vue vitest @vitejs/plugin-vue @vue/test-utils eslint vue-tsc version
```

- [ ] 验证 pnpm 输出每个包的版本号。
- [ ] 确认后续 `package.json` 不写 `"latest"`。

**验收：**
- 命令退出码为 0。
- 每个依赖都有明确版本号。

### 任务 P0.2：初始化项目文件

**创建：**
- `/home/fuyu/starter/admin-starter/package.json`
- `/home/fuyu/starter/admin-starter/index.html`
- `/home/fuyu/starter/admin-starter/tsconfig.json`
- `/home/fuyu/starter/admin-starter/tsconfig.node.json`
- `/home/fuyu/starter/admin-starter/vite.config.ts`
- `/home/fuyu/starter/admin-starter/vitest.config.ts`
- `/home/fuyu/starter/admin-starter/eslint.config.js`
- `/home/fuyu/starter/admin-starter/src/main.ts`
- `/home/fuyu/starter/admin-starter/src/App.vue`

- [ ] 写入基础 Vite + Vue 3 + TypeScript 配置。
- [ ] `package.json` 写入 P0.1 确认过的明确版本。
- [ ] 安装依赖：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm install
```

- [ ] 运行基础构建：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm run build
```

**验收：**
- 生成 `package-lock.json`。
- 构建失败时只能是后续阶段尚未接入 router/provider 的缺失问题；不得有依赖安装错误或 TypeScript 配置语法错误。

### 任务 P0.3：写入项目规则文档初版

**创建：**
- `/home/fuyu/starter/admin-starter/AGENTS.md`
- `/home/fuyu/starter/admin-starter/docs/ai/project-rules.md`
- `/home/fuyu/starter/admin-starter/docs/ai/api-contract.md`

- [ ] `AGENTS.md` 写入 POST-only、分层、DTO/model/mapper、mock、nvm、联网查询依赖、中文文档和注释等硬规则。
- [ ] `project-rules.md` 说明 `pages / features / shared` 边界。
- [ ] `api-contract.md` 说明 `PageParams`、`PageResult`、`ApiResult` 和 `DataSource`。

**验收：**

```bash
cd /home/fuyu/starter/admin-starter
rg "POST|DTO|mock|mapper|nvm|联网|中文|pages|features|shared" AGENTS.md docs/ai
```

预期：输出覆盖所有硬规则。

---

## P1 应用基础设施

### 任务 P1.1：接入样式和 Provider

**创建：**
- `/home/fuyu/starter/admin-starter/postcss.config.js`
- `/home/fuyu/starter/admin-starter/tailwind.config.ts`
- `/home/fuyu/starter/admin-starter/src/style.css`
- `/home/fuyu/starter/admin-starter/src/app/providers/AppProviders.vue`
- `/home/fuyu/starter/admin-starter/src/app/theme/index.ts`

**修改：**
- `/home/fuyu/starter/admin-starter/src/main.ts`
- `/home/fuyu/starter/admin-starter/src/App.vue`

- [ ] 接入 Tailwind CSS。
- [ ] 接入 Naive UI 的 `NConfigProvider`、`NDialogProvider`、`NMessageProvider`。
- [ ] 设置基础中文 locale 和主题 overrides。
- [ ] `src/main.ts` 引入 `src/style.css`。

**验收：**

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm run build
```

预期：不得出现 Tailwind 或 Naive UI 导入错误。

### 任务 P1.2：接入 Router、Pinia 和菜单壳

**创建：**
- `/home/fuyu/starter/admin-starter/src/app/router/index.ts`
- `/home/fuyu/starter/admin-starter/src/app/menu/index.ts`
- `/home/fuyu/starter/admin-starter/src/pages/category/list.vue`
- `/home/fuyu/starter/admin-starter/src/pages/article/list.vue`
- `/home/fuyu/starter/admin-starter/src/pages/article/detail.vue`

**修改：**
- `/home/fuyu/starter/admin-starter/src/main.ts`
- `/home/fuyu/starter/admin-starter/src/App.vue`

- [ ] 创建路由：`/` 重定向到 `/category`，并提供 `/category`、`/article`、`/article/:id`。
- [ ] 创建菜单配置，只包含 Category Demo 和 Article Demo。
- [ ] `src/main.ts` 使用 `createPinia()` 和 router。
- [ ] 临时页面只显示可识别标题，不引入业务逻辑。

**验收：**

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm run build
pnpm run dev
```

人工验证：
- 打开本地 URL。
- `/category` 显示 Category Demo。
- `/article` 显示 Article Demo。
- `/article/1` 显示 article id。

---

## P2 POST-only 数据源和 mock

### 任务 P2.1：实现共享 API 契约

**创建：**
- `/home/fuyu/starter/admin-starter/src/shared/api/contract.ts`
- `/home/fuyu/starter/admin-starter/src/shared/api/data-source.ts`
- `/home/fuyu/starter/admin-starter/src/shared/api/request.ts`

- [ ] 定义 `PageParams`、`PageResult`、`ApiResult`、`DataSource`。
- [ ] `DataSource` 只暴露 `post<TResponse, TPayload>()`。
- [ ] `createDataSource()` 根据 `VITE_DATA_SOURCE` 选择 mock 或 http。

**验收：**
- 搜索确认没有新增 GET/PUT/PATCH/DELETE 风格数据源方法：

```bash
cd /home/fuyu/starter/admin-starter
rg "get<|put<|patch<|delete<|\\.get\\(|\\.put\\(|\\.patch\\(|\\.delete\\(" src/shared src/features src/pages
```

预期：无业务数据源相关命中。

### 任务 P2.2：实现 http adapter

**创建：**
- `/home/fuyu/starter/admin-starter/src/shared/api/adapters/http-adapter.ts`

- [ ] 使用 Axios 创建 client。
- [ ] `baseURL` 使用 `import.meta.env.VITE_API_BASE_URL`。
- [ ] 只实现 `post()`，返回 `response.data`。

**验收：**

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm run build
```

预期：TypeScript 编译通过。

### 任务 P2.3：实现 mock router、database 和注册入口

**创建：**
- `/home/fuyu/starter/admin-starter/src/features/register-mocks.ts`
- `/home/fuyu/starter/admin-starter/src/shared/api/adapters/mock-adapter.ts`
- `/home/fuyu/starter/admin-starter/src/shared/api/adapters/mock/router.ts`
- `/home/fuyu/starter/admin-starter/src/shared/api/adapters/mock/database.ts`
- `/home/fuyu/starter/admin-starter/src/shared/api/adapters/mock/delay.ts`
- `/home/fuyu/starter/admin-starter/src/shared/api/adapters/mock/errors.ts`

- [ ] `router.ts` 提供 `registerMockRoute()` 和 `dispatchMockRoute()`。
- [ ] 未注册 route 时抛出包含 URL 的错误。
- [ ] `database.ts` 提供可变内存表：list/find/insert/update/remove。
- [ ] `mock-adapter.ts` 首次创建时调用 `registerMocks()`，并确保只注册一次。

**验收：**

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm run test
pnpm run build
```

测试至少覆盖：
- 已注册 mock route 可 dispatch。
- 未注册 mock route 抛出 `Mock route not registered: <url>`。
- mock table 可以新增、编辑、删除。

---

## P3 通用 CRUD UI 基元

### 任务 P3.1：实现 SchemaForm

**创建：**
- `/home/fuyu/starter/admin-starter/src/shared/ui/schema-form/types.ts`
- `/home/fuyu/starter/admin-starter/src/shared/ui/schema-form/SchemaForm.vue`
- `/home/fuyu/starter/admin-starter/src/shared/utils/object.ts`

- [ ] 支持 input、textarea、password、number、select、date、datetime、radio、checkbox、cascader、upload、rich-text、custom。
- [ ] 暴露 `validate()`、`getFormValue()`、`resetFields()`、`setField(path, value)`。
- [ ] custom 类型必须传入 `component`。

**验收：**
- 组件测试覆盖设置字段、重置字段、读取值、必填校验。
- 命令：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm run test
pnpm run build
```

### 任务 P3.2：实现 SearchForm

**创建：**
- `/home/fuyu/starter/admin-starter/src/shared/ui/search-form/SearchForm.vue`

- [ ] 基于 SchemaForm。
- [ ] 默认所有字段非必填。
- [ ] emit `search(filter)` 和 `reset()`。
- [ ] 支持额外操作按钮插槽。

**验收：**
- 测试提交时 emit 的 filter payload。
- 测试 reset 后 filter 清空。

### 任务 P3.3：实现 DataTable

**创建：**
- `/home/fuyu/starter/admin-starter/src/shared/ui/data-table/types.ts`
- `/home/fuyu/starter/admin-starter/src/shared/ui/data-table/DataTable.vue`
- `/home/fuyu/starter/admin-starter/src/shared/composables/usePagination.ts`

- [ ] 支持远程分页、loading、reload、filter、sorter、selection、action column、scroll-x。
- [ ] `request(params)` 的 params 必须包含 page、limit、filter、sorter。
- [ ] 暴露 `reload()`、`setFilter(filter)`、`clearSelection()`。

**验收：**
- 测试筛选和排序变化会进入 request payload。
- 测试 reload 保留当前 filter。
- 测试 clearSelection 清空选中项。

### 任务 P3.4：实现 EditDialog 和 EditDrawer

**创建：**
- `/home/fuyu/starter/admin-starter/src/shared/ui/edit-dialog/createEditDialog.ts`
- `/home/fuyu/starter/admin-starter/src/shared/ui/edit-drawer/createEditDrawer.ts`
- `/home/fuyu/starter/admin-starter/src/shared/composables/useAsyncAction.ts`

- [ ] 内部使用 SchemaForm。
- [ ] 支持异步提交。
- [ ] 提交 loading 时禁止关闭。
- [ ] 提交成功 resolve，取消返回可识别状态或 reject。
- [ ] 支持 before/after form content 插槽。

**验收：**
- 测试未完成提交时确认按钮 loading。
- 测试未完成提交时关闭被阻止。
- 测试提交成功后 resolve。

---

## P4 Category CRUD demo

### 任务 P4.1：实现 category feature 契约

**创建：**
- `/home/fuyu/starter/admin-starter/src/features/category/dto.ts`
- `/home/fuyu/starter/admin-starter/src/features/category/model.ts`
- `/home/fuyu/starter/admin-starter/src/features/category/mapper.ts`
- `/home/fuyu/starter/admin-starter/src/features/category/api.ts`

- [ ] DTO 使用 `sort_order`、`update_time`、`status: 0 | 1`。
- [ ] Model 使用 `sortOrder`、`updatedAt`、`status: 'enabled' | 'disabled'`。
- [ ] mapper 负责状态和字段名转换。
- [ ] API 只暴露 `getCategoryPage()`、`saveCategory()`、`deleteCategory()`、`updateCategoryStatus()`。

**验收：**
- mapper 单测覆盖 0/1 状态转换。
- 搜索确认页面没有 import category DTO：

```bash
cd /home/fuyu/starter/admin-starter
rg "features/category/dto|features/category/mock" src/pages
```

预期：无输出。

### 任务 P4.2：实现 category mock

**创建：**
- `/home/fuyu/starter/admin-starter/src/features/category/mock.ts`

**修改：**
- `/home/fuyu/starter/admin-starter/src/features/register-mocks.ts`

- [ ] 注册 `/category/page`、`/category/save`、`/category/delete`、`/category/update-status`。
- [ ] 支持分页、name 筛选、status 筛选、sort_order 排序、update_time 排序。
- [ ] 支持新增、编辑、删除、状态切换。
- [ ] mock 返回 DTO，不返回 Model。

**验收：**
- mock 单测覆盖分页、筛选、排序、CRUD、状态切换。
- `register-mocks.ts` 中导入并执行 category mock 注册函数。

### 任务 P4.3：实现 category 页面

**创建：**
- `/home/fuyu/starter/admin-starter/src/features/category/search.schema.ts`
- `/home/fuyu/starter/admin-starter/src/features/category/edit.schema.ts`
- `/home/fuyu/starter/admin-starter/src/features/category/columns.ts`
- `/home/fuyu/starter/admin-starter/src/features/category/actions.ts`

**修改：**
- `/home/fuyu/starter/admin-starter/src/pages/category/list.vue`

- [ ] 页面组合 SearchForm、DataTable、EditDialog 或 EditDrawer。
- [ ] 页面只 import feature 的 API/actions/schema/columns/model。
- [ ] 支持搜索、重置、新增、编辑、删除、启用/禁用。

**验收：**

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm run test
pnpm run build
pnpm run dev
```

人工验证：
- `/category` 初始列表加载。
- 输入名称后搜索结果变化。
- 新增后列表出现新记录。
- 编辑后字段变化。
- 删除后记录消失。
- 状态切换后标签变化。

---

## P5 内容运营 UI 基元

### 任务 P5.1：实现 UploadField

**创建：**
- `/home/fuyu/starter/admin-starter/src/shared/ui/upload-field/types.ts`
- `/home/fuyu/starter/admin-starter/src/shared/ui/upload-field/UploadField.vue`

- [ ] 定义 `UploadResult` 和 `UploadService`。
- [ ] 通过 props 接收 upload service。
- [ ] emit `update:value`。
- [ ] 不绑定任何博客或后端特定上传地址。

**验收：**
- 组件测试使用 fake upload service，断言 emit `{ url, alt }`。

### 任务 P5.2：实现 RichTextField

**创建：**
- `/home/fuyu/starter/admin-starter/src/shared/ui/rich-text-field/RichTextField.vue`

- [ ] 实现前联网确认 `@ckeditor/ckeditor5-vue` 和 `ckeditor5` 版本。
- [ ] 安装明确版本，不使用 `@latest`。
- [ ] 支持 `v-model:value`、`defaultValue`、`getContent()`、`clearContent()`、`addContent(html)`。
- [ ] 支持图片、表格、链接、源码编辑、HTML support、Office 粘贴、Markdown 粘贴。
- [ ] 保留 custom component 扩展点，但默认不注册业务组件。
- [ ] 不引入 preview 包、big-btn CTA、业务 renderer 或 wordCount console log。

**验收：**
- `pnpm run build` 通过。
- 搜索确认没有 preview 或业务 CTA：

```bash
cd /home/fuyu/starter/admin-starter
rg "preview|big-btn|插入 CTA|wordCount|customComponent\\.renderer" src/shared/ui/rich-text-field
```

预期：无业务耦合命中。

### 任务 P5.3：实现 I18nCopyTable

**创建：**
- `/home/fuyu/starter/admin-starter/src/shared/ui/i18n-copy-table/I18nCopyTable.vue`

- [ ] 支持语言列表、必填语言、多列文案。
- [ ] 暴露 `validate()` 和 `getData()`。
- [ ] 提供 `translate(source, targetLanguage)` prop。
- [ ] 默认 mock 翻译返回原文加目标语言 code 后缀。

**验收：**
- 测试必填语言为空时 `validate()` reject。
- 测试 `getData()` 返回按语言分组的数据。

### 任务 P5.4：实现 DescriptionTable 和日期工具

**创建：**
- `/home/fuyu/starter/admin-starter/src/shared/ui/description-table/DescriptionTable.vue`
- `/home/fuyu/starter/admin-starter/src/shared/utils/date.ts`

- [ ] DescriptionTable 接收 label/value/render 配置。
- [ ] `formatDateTime()` 使用 `zh-CN` 格式化时间。

**验收：**
- 组件测试覆盖普通值和 render 值。
- 日期工具测试覆盖 string、number、Date 输入。

---

## P6 Article 内容运营 demo

### 任务 P6.1：实现 article feature 契约

**创建：**
- `/home/fuyu/starter/admin-starter/src/features/article/dto.ts`
- `/home/fuyu/starter/admin-starter/src/features/article/model.ts`
- `/home/fuyu/starter/admin-starter/src/features/article/mapper.ts`
- `/home/fuyu/starter/admin-starter/src/features/article/api.ts`

- [ ] DTO 使用 `cover_url`、`seo_title`、`seo_description`、`content_html`、`i18n_copy`、`update_time`、`status: 0 | 1`。
- [ ] Model 使用 `coverUrl`、`seoTitle`、`seoDescription`、`contentHtml`、`i18nCopy`、`updatedAt`、`status: 'draft' | 'published'`。
- [ ] API 只暴露 `getArticlePage()`、`getArticleDetail()`、`saveArticle()`、`deleteArticle()`、`updateArticleStatus()`。

**验收：**
- mapper 单测覆盖状态、封面、SEO、富文本、多语言字段转换。

### 任务 P6.2：实现 article mock

**创建：**
- `/home/fuyu/starter/admin-starter/src/features/article/mock.ts`

**修改：**
- `/home/fuyu/starter/admin-starter/src/features/register-mocks.ts`

- [ ] 注册 `/article/page`、`/article/detail`、`/article/save`、`/article/delete`、`/article/update-status`。
- [ ] 支持列表、搜索、详情、新增、编辑、删除、发布、下线。
- [ ] 支持封面 URL、SEO 字段、富文本 HTML、多语言文案。
- [ ] mock 返回 DTO，不返回 Model。

**验收：**
- mock 单测覆盖列表、详情、保存、删除、发布、下线。
- `register-mocks.ts` 中导入并执行 article mock 注册函数。

### 任务 P6.3：实现 article 列表页

**创建：**
- `/home/fuyu/starter/admin-starter/src/features/article/search.schema.ts`
- `/home/fuyu/starter/admin-starter/src/features/article/edit.schema.ts`
- `/home/fuyu/starter/admin-starter/src/features/article/columns.ts`
- `/home/fuyu/starter/admin-starter/src/features/article/actions.ts`
- `/home/fuyu/starter/admin-starter/src/features/article/composables.ts`

**修改：**
- `/home/fuyu/starter/admin-starter/src/pages/article/list.vue`

- [ ] 使用 SearchForm 和 DataTable。
- [ ] 支持新建、编辑、详情、删除、发布、下线。
- [ ] 编辑表单包含封面、SEO、富文本、多语言文案。
- [ ] 页面不得 import DTO 或 mock。

**验收：**
- `/article` 可搜索、新建、编辑、删除、发布、下线。
- 搜索确认页面无 DTO/mock import：

```bash
cd /home/fuyu/starter/admin-starter
rg "features/article/dto|features/article/mock" src/pages
```

预期：无输出。

### 任务 P6.4：实现 article 详情页

**修改：**
- `/home/fuyu/starter/admin-starter/src/pages/article/detail.vue`

- [ ] 使用 `getArticleDetail()` 获取详情。
- [ ] 使用 DescriptionTable 展示元数据。
- [ ] 展示封面图、SEO 字段、只读富文本 HTML、多语言文案。
- [ ] 详情不存在时显示可读错误状态。

**验收：**
- `/article/:id` 可渲染详情。
- 不存在 id 时显示错误状态。
- 从列表点击详情能跳转到正确页面。

---

## P7 文档、质量和发布准备

### 任务 P7.1：完善 AI 文档

**创建或修改：**
- `/home/fuyu/starter/admin-starter/docs/ai/project-rules.md`
- `/home/fuyu/starter/admin-starter/docs/ai/module-generation.md`
- `/home/fuyu/starter/admin-starter/docs/ai/api-contract.md`
- `/home/fuyu/starter/admin-starter/docs/ai/ui-patterns.md`

- [ ] `project-rules.md` 说明分层、禁止项、全局规则。
- [ ] `module-generation.md` 说明如何复制 category/article 模式生成新模块。
- [ ] `api-contract.md` 说明 POST-only、分页契约、mock DTO、mapper。
- [ ] `ui-patterns.md` 说明 SearchForm + DataTable、EditDialog/EditDrawer、UploadField、RichTextField、I18nCopyTable。

**验收：**

```bash
cd /home/fuyu/starter/admin-starter
rg "POST|DTO|mock|mapper|SearchForm|DataTable|EditDialog|EditDrawer|UploadField|RichTextField|I18nCopyTable|nvm|联网|中文" AGENTS.md docs/ai
```

预期：输出覆盖所有关键规则。

### 任务 P7.2：完善 README 和环境示例

**创建：**
- `/home/fuyu/starter/admin-starter/README.md`
- `/home/fuyu/starter/admin-starter/.env.example`

- [ ] README 说明 starter 是什么、不是什么。
- [ ] README 说明技术栈、目录结构、POST-only API、数据源切换、mock 使用、demo 模块、依赖版本规则和 nvm 前置命令。
- [ ] `.env.example` 包含 `VITE_DATA_SOURCE=mock` 和 `VITE_API_BASE_URL=https://example.com/api`。

**验收：**
- README 中能搜索到以下关键词：

```bash
cd /home/fuyu/starter/admin-starter
rg "starter|POST-only|VITE_DATA_SOURCE|mock|http|pages|features|shared|nvm|联网|Category|Article" README.md .env.example
```

### 任务 P7.3：完整自动验证

- [ ] 运行 lint、test、build：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm run lint
pnpm run test
pnpm run build
```

**验收：**
- 三个命令全部以 code 0 退出。
- 测试覆盖 mapper、mock、SchemaForm、SearchForm、DataTable、UploadField、I18nCopyTable、DescriptionTable 和日期工具。

### 任务 P7.4：完整人工验收

- [ ] 启动开发服务：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm run dev
```

人工验收清单：
- [ ] `/category` 可加载。
- [ ] `/category` 可搜索、重置、新增、编辑、删除、启用、禁用。
- [ ] `/article` 可加载。
- [ ] `/article` 可搜索、重置、新建、编辑、删除、发布、下线。
- [ ] `/article/:id` 可展示封面、元数据、SEO、富文本、多语言文案。
- [ ] mock 数据在当前页面会话中可变。
- [ ] 刷新后 mock 数据恢复初始内存数据。
- [ ] 控制台没有运行时错误。

---

## 版本交付边界

### v0.1 CRUD 基座

包含 P0、P1、P2、P3、P4 和 P7.1 的 CRUD 相关文档。适合纯 CRUD 后台复制使用。

**v0.1 验收命令：**

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm run lint
pnpm run test
pnpm run build
```

**v0.1 人工验收：**
- `/category` 完整 CRUD 可用。

### v0.2 内容运营能力

包含 P5 和 P6。适合文章、内容、运营后台复制使用。

**v0.2 验收命令：**

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
pnpm run lint
pnpm run test
pnpm run build
```

**v0.2 人工验收：**
- `/article` 和 `/article/:id` 完整内容管理流程可用。

### v0.3 内部可用版本

包含 P7 全部任务。适合作为团队内部 starter 分发。

**v0.3 验收：**
- 自动验证全部通过。
- 人工验收清单全部完成。
- README 和 AI 文档能指导新增一个同类业务模块。

## 执行建议

- 每完成一个任务点提交一次，提交信息使用中文或清晰英文均可，但文档和注释保持中文。
- 若当前目录未初始化 Git，可先不提交，但每个阶段完成后至少记录已完成任务和验证结果。
- 如果某阶段验证失败，不进入下一阶段；先修正失败项。
- CKEditor 相关任务不要提前到 v0.1 执行，避免把内容运营复杂度带入 CRUD 基座。

## 自检

- 规格覆盖：本计划覆盖项目壳、Provider、Router、Pinia、POST-only 数据源、mock、CRUD UI、category demo、内容运营 UI、article demo、AI 文档、README 和完整验证。
- 占位符检查：计划没有 TODO/TBD。`<confirmed-version>` 是依赖安装前的明确占位，执行 P0.1 后必须替换。
- 类型一致性：`PageParams`、`PageResult`、`ApiResult`、`DataSource`、DTO、Model、Mapper、UploadResult、各组件 expose 方法在阶段之间保持一致。
