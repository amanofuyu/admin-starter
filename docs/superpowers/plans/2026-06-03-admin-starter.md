# Admin Starter 实施计划

> **给 agentic worker 的要求：** 执行本计划时必须按任务推进。推荐使用
> `superpowers:subagent-driven-development`，或使用 `superpowers:executing-plans`。
> 任务使用 checkbox（`- [ ]`）跟踪。

**目标：** 构建一个可直接 clone 后修改的 Vue 3 后台 starter，服务 CRUD 后台和内容运营后台。
默认采用 POST-only API、mock-first 数据源、可复用 UI 基元，并内置面向 AI 的项目规则。

**架构：** starter 分为 `pages`、`features` 和 `shared` 三层。`pages` 只组合路由页面；
`features` 持有业务契约、模型、mapper、mock、schema、columns 和 actions；
`shared` 持有 UI 基元和数据源基础设施。

**技术栈：** Vue 3、Vite、TypeScript、Vue Router、Pinia、Naive UI、Tailwind CSS、
Axios、VueUse、CKEditor 5、Vitest、Vue Test Utils、ESLint。

---

## 来源文档

- 设计文档：`/home/fuyu/starter/admin-starter/docs/admin-starter-design.md`
- starter 目标根目录：`/home/fuyu/starter/admin-starter`
- 现有后台参考来源：`/home/fuyu/projects/new_blog/apps/admin`

## 不可违反的规则

- 在 WSL/nvm 环境中运行任何 Node 命令前，必须先显式加载 nvm：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
```

- 安装依赖前，必须联网查询当前最新版本：

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm view vue version
npm view vite version
npm view typescript version
npm view vue-router version
npm view pinia version
npm view naive-ui version
npm view tailwindcss version
npm view axios version
npm view @vueuse/core version
npm view @ckeditor/ckeditor5-vue version
```

- 查询版本后，`package.json` 必须写入确认过的明确版本号或明确 semver 范围，不要提交 `"latest"`。
- 后端集成默认 POST-only，不把 REST 路径作为主要契约。
- v0.1/v0.2 不增加登录、鉴权守卫、token 注入、菜单权限或按钮权限。
- 页面不得直接 import DTO 或 mock。
- mock 必须返回 DTO 形状的数据，由 mapper 转换为页面使用的 model。
- 文档和注释都用中文书写。

## 文件结构

计划完成后形成以下结构：

```txt
/home/fuyu/starter/admin-starter/
  AGENTS.md
  README.md
  index.html
  package.json
  postcss.config.js
  tailwind.config.ts
  tsconfig.json
  tsconfig.node.json
  vite.config.ts
  vitest.config.ts
  eslint.config.js
  src/
    App.vue
    main.ts
    app/
      menu/index.ts
      providers/AppProviders.vue
      router/index.ts
      theme/index.ts
    pages/
      article/detail.vue
      article/list.vue
      category/list.vue
    features/
      register-mocks.ts
      article/actions.ts
      article/api.ts
      article/columns.ts
      article/composables.ts
      article/dto.ts
      article/edit.schema.ts
      article/mapper.ts
      article/mock.ts
      article/model.ts
      article/search.schema.ts
      category/actions.ts
      category/api.ts
      category/columns.ts
      category/dto.ts
      category/edit.schema.ts
      category/mapper.ts
      category/mock.ts
      category/model.ts
      category/search.schema.ts
    shared/
      api/adapters/http-adapter.ts
      api/adapters/mock-adapter.ts
      api/adapters/mock/database.ts
      api/adapters/mock/delay.ts
      api/adapters/mock/errors.ts
      api/adapters/mock/router.ts
      api/contract.ts
      api/data-source.ts
      api/request.ts
      composables/useAsyncAction.ts
      composables/usePagination.ts
      ui/data-table/DataTable.vue
      ui/data-table/types.ts
      ui/description-table/DescriptionTable.vue
      ui/edit-dialog/createEditDialog.ts
      ui/edit-drawer/createEditDrawer.ts
      ui/i18n-copy-table/I18nCopyTable.vue
      ui/rich-text-field/RichTextField.vue
      ui/schema-form/SchemaForm.vue
      ui/schema-form/types.ts
      ui/search-form/SearchForm.vue
      ui/upload-field/UploadField.vue
      ui/upload-field/types.ts
      utils/date.ts
      utils/object.ts
  docs/
    ai/api-contract.md
    ai/module-generation.md
    ai/project-rules.md
    ai/ui-patterns.md
```

---

## Task 1: 初始化项目壳

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/package.json`
- 创建：`/home/fuyu/starter/admin-starter/index.html`
- 创建：`/home/fuyu/starter/admin-starter/tsconfig.json`
- 创建：`/home/fuyu/starter/admin-starter/tsconfig.node.json`
- 创建：`/home/fuyu/starter/admin-starter/vite.config.ts`
- 创建：`/home/fuyu/starter/admin-starter/vitest.config.ts`
- 创建：`/home/fuyu/starter/admin-starter/eslint.config.js`
- 创建：`/home/fuyu/starter/admin-starter/src/main.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/App.vue`

- [ ] **Step 1: 联网确认依赖版本**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm view vue vite typescript vue-router pinia naive-ui tailwindcss axios @vueuse/core vitest @vitejs/plugin-vue eslint version
```

预期：npm 输出所有包的当前版本，且没有网络错误。

- [ ] **Step 2: 创建 `package.json`**

使用 Step 1 确认过的版本号。下面 JSON 只展示字段结构，版本号必须替换为联网查询到的明确版本，
不要提交 `"latest"`，因为 starter 需要可复现安装。脚本名称保持稳定，后续任务会引用这些脚本：

```json
{
  "name": "admin-starter",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "eslint ."
  },
  "dependencies": {
    "@ckeditor/ckeditor5-vue": "<confirmed-version>",
    "@vueuse/core": "<confirmed-version>",
    "axios": "<confirmed-version>",
    "naive-ui": "<confirmed-version>",
    "pinia": "<confirmed-version>",
    "vue": "<confirmed-version>",
    "vue-router": "<confirmed-version>"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "<confirmed-version>",
    "@vitejs/plugin-vue": "<confirmed-version>",
    "@vue/test-utils": "<confirmed-version>",
    "eslint": "<confirmed-version>",
    "tailwindcss": "<confirmed-version>",
    "typescript": "<confirmed-version>",
    "vite": "<confirmed-version>",
    "vitest": "<confirmed-version>",
    "vue-tsc": "<confirmed-version>"
  }
}
```

- [ ] **Step 3: 安装依赖**

确认所有 `<confirmed-version>` 都已替换后运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm install
```

预期：生成 `package-lock.json`，npm 以 code 0 退出。

- [ ] **Step 4: 添加最小 Vite 应用文件**

`index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Admin Starter</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

`src/main.ts`:

```ts
import { createApp } from 'vue'
import App from './App.vue'

createApp(App).mount('#app')
```

`src/App.vue`:

```vue
<template>
  <main class="min-h-screen bg-slate-50 text-slate-950">
    <router-view />
  </main>
</template>
```

- [ ] **Step 5: 验证项目壳**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm run build
```

预期：第一次构建最多只能因为 router/provider 文件尚未创建而失败。如果因为缺包或 TypeScript
配置语法失败，必须先修正 Task 1 再继续。

- [ ] **Step 6: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add package.json package-lock.json index.html tsconfig.json tsconfig.node.json vite.config.ts vitest.config.ts eslint.config.js src/main.ts src/App.vue
git commit -m "chore: initialize admin starter shell"
```

---

## Task 2: 配置样式和应用 Provider

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/postcss.config.js`
- 创建：`/home/fuyu/starter/admin-starter/tailwind.config.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/style.css`
- 创建：`/home/fuyu/starter/admin-starter/src/app/providers/AppProviders.vue`
- 创建：`/home/fuyu/starter/admin-starter/src/app/theme/index.ts`
- 修改：`/home/fuyu/starter/admin-starter/src/main.ts`
- 修改：`/home/fuyu/starter/admin-starter/src/App.vue`

- [ ] **Step 1: 添加 Tailwind 和全局 CSS**

`postcss.config.js`:

```js
export default {
  plugins: {
    '@tailwindcss/postcss': {}
  }
}
```

`tailwind.config.ts`:

```ts
export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {}
  }
}
```

`src/style.css`:

```css
@import "tailwindcss";

body {
  margin: 0;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
```

- [ ] **Step 2: 添加 Naive UI provider**

`src/app/providers/AppProviders.vue`:

```vue
<script setup lang="ts">
import { dateZhCN, NConfigProvider, NDialogProvider, NMessageProvider, zhCN } from 'naive-ui'
import { naiveThemeOverrides } from '../theme'
</script>

<template>
  <NConfigProvider :locale="zhCN" :date-locale="dateZhCN" :theme-overrides="naiveThemeOverrides">
    <NDialogProvider>
      <NMessageProvider>
        <slot />
      </NMessageProvider>
    </NDialogProvider>
  </NConfigProvider>
</template>
```

`src/app/theme/index.ts`:

```ts
import type { GlobalThemeOverrides } from 'naive-ui'

export const naiveThemeOverrides: GlobalThemeOverrides = {
  common: {
    borderRadius: '6px',
    primaryColor: '#2563eb',
    primaryColorHover: '#1d4ed8',
    primaryColorPressed: '#1e40af'
  }
}
```

- [ ] **Step 3: 接入 provider**

`src/main.ts`:

```ts
import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

createApp(App).mount('#app')
```

`src/App.vue`:

```vue
<script setup lang="ts">
import AppProviders from './app/providers/AppProviders.vue'
</script>

<template>
  <AppProviders>
    <main class="min-h-screen bg-slate-50 text-slate-950">
      <router-view />
    </main>
  </AppProviders>
</template>
```

- [ ] **Step 4: 验证样式编译**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm run build
```

预期：如果 Task 3 尚未完成，构建最多只能进入 router 相关错误；不得再出现 Tailwind 或 Naive UI 导入错误。

- [ ] **Step 5: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add postcss.config.js tailwind.config.ts src/style.css src/app/providers/AppProviders.vue src/app/theme/index.ts src/main.ts src/App.vue
git commit -m "feat: configure app providers and styling"
```

---

## Task 3: 添加 Router 和菜单壳

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/src/app/router/index.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/app/menu/index.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/pages/category/list.vue`
- 创建：`/home/fuyu/starter/admin-starter/src/pages/article/list.vue`
- 创建：`/home/fuyu/starter/admin-starter/src/pages/article/detail.vue`
- 修改：`/home/fuyu/starter/admin-starter/src/main.ts`

- [ ] **Step 1: 创建路由模块**

`src/app/router/index.ts`:

```ts
import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/category' },
    { path: '/category', component: () => import('../../pages/category/list.vue') },
    { path: '/article', component: () => import('../../pages/article/list.vue') },
    { path: '/article/:id', component: () => import('../../pages/article/detail.vue') }
  ]
})
```

`src/app/menu/index.ts`:

```ts
import type { MenuOption } from 'naive-ui'
import { RouterLink } from 'vue-router'
import { h } from 'vue'

export const menuOptions: MenuOption[] = [
  {
    key: 'category',
    label: () => h(RouterLink, { to: '/category' }, { default: () => 'Category Demo' })
  },
  {
    key: 'article',
    label: () => h(RouterLink, { to: '/article' }, { default: () => 'Article Demo' })
  }
]
```

- [ ] **Step 2: 创建临时页面**

`src/pages/category/list.vue`:

```vue
<template>
  <section class="p-6">Category Demo</section>
</template>
```

`src/pages/article/list.vue`:

```vue
<template>
  <section class="p-6">Article Demo</section>
</template>
```

`src/pages/article/detail.vue`:

```vue
<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section class="p-6">Article Detail: {{ route.params.id }}</section>
</template>
```

- [ ] **Step 3: 安装 router 和 Pinia**

`src/main.ts`:

```ts
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './app/router'
import './style.css'

createApp(App).use(createPinia()).use(router).mount('#app')
```

- [ ] **Step 4: 验证路由**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm run build
```

预期：TypeScript 和 Vite 构建成功，或只暴露后续任务尚未创建的 UI feature 文件。

- [ ] **Step 5: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add src/app/router/index.ts src/app/menu/index.ts src/pages/category/list.vue src/pages/article/list.vue src/pages/article/detail.vue src/main.ts
git commit -m "feat: add router and menu shell"
```

---

## Task 4: 实现 POST-only 数据源契约

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/src/features/register-mocks.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/api/contract.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/api/data-source.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/api/request.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/api/adapters/http-adapter.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/api/adapters/mock-adapter.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/api/adapters/mock/router.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/api/adapters/mock/database.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/api/adapters/mock/delay.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/api/adapters/mock/errors.ts`

- [ ] **Step 1: 定义共享契约**

`src/shared/api/contract.ts`:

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

export interface DataSource {
  post<TResponse, TPayload = unknown>(url: string, payload?: TPayload): Promise<TResponse>
}
```

- [ ] **Step 2: 添加 mock router**

`src/shared/api/adapters/mock/router.ts`:

```ts
export type MockHandler<TPayload = unknown, TResponse = unknown> = (payload: TPayload) => Promise<TResponse> | TResponse

const handlers = new Map<string, MockHandler>()

export function registerMockRoute<TPayload, TResponse>(url: string, handler: MockHandler<TPayload, TResponse>) {
  handlers.set(url, handler as MockHandler)
}

export async function dispatchMockRoute<TResponse, TPayload = unknown>(url: string, payload?: TPayload): Promise<TResponse> {
  const handler = handlers.get(url)

  if (!handler) {
    throw new Error(`Mock route not registered: ${url}`)
  }

  return handler(payload) as Promise<TResponse>
}
```

- [ ] **Step 3: 添加 mock 统一注册入口和数据源选择**

`src/features/register-mocks.ts`：

```ts
export function registerMocks() {
  // 业务 mock 在后续 feature 任务中导入并注册。
}
```

`src/shared/api/data-source.ts`:

```ts
import type { DataSource } from './contract'
import { createHttpAdapter } from './adapters/http-adapter'
import { createMockAdapter } from './adapters/mock-adapter'

export function createDataSource(): DataSource {
  if (import.meta.env.VITE_DATA_SOURCE === 'http') {
    return createHttpAdapter()
  }

  return createMockAdapter()
}
```

`src/shared/api/request.ts`:

```ts
import { createDataSource } from './data-source'

export const request = createDataSource()
```

- [ ] **Step 4: 实现 adapter**

`src/shared/api/adapters/http-adapter.ts`:

```ts
import axios from 'axios'
import type { DataSource } from '../contract'

export function createHttpAdapter(): DataSource {
  const client = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 15000
  })

  return {
    async post<TResponse, TPayload = unknown>(url: string, payload?: TPayload) {
      const response = await client.post<TResponse>(url, payload)
      return response.data
    }
  }
}
```

`src/shared/api/adapters/mock-adapter.ts`:

```ts
import type { DataSource } from '../contract'
import { registerMocks } from '../../../features/register-mocks'
import { mockDelay } from './mock/delay'
import { dispatchMockRoute } from './mock/router'

let registered = false

export function createMockAdapter(): DataSource {
  if (!registered) {
    registerMocks()
    registered = true
  }

  return {
    async post<TResponse, TPayload = unknown>(url: string, payload?: TPayload) {
      await mockDelay()
      return dispatchMockRoute<TResponse, TPayload>(url, payload)
    }
  }
}
```

- [ ] **Step 5: 添加 mock helper**

`src/shared/api/adapters/mock/delay.ts`:

```ts
export function mockDelay(ms = 180) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}
```

`src/shared/api/adapters/mock/errors.ts`:

```ts
export function createMockError(message: string) {
  return {
    code: 500,
    message,
    data: null
  }
}
```

`src/shared/api/adapters/mock/database.ts`:

```ts
export interface MockRecord {
  id: string
}

export function createMockTable<T extends MockRecord>(initialRows: T[]) {
  let rows = [...initialRows]

  return {
    list: () => rows,
    find: (id: string) => rows.find((row) => row.id === id),
    insert: (row: T) => {
      rows = [row, ...rows]
      return row
    },
    update: (id: string, patch: Partial<T>) => {
      const next = rows.map((row) => (row.id === id ? { ...row, ...patch } : row))
      rows = next
      return rows.find((row) => row.id === id)
    },
    remove: (id: string) => {
      rows = rows.filter((row) => row.id !== id)
    }
  }
}
```

- [ ] **Step 6: 验证 API 编译**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm run build
```

预期：data source code compiles without DTO/model coupling.

- [ ] **Step 7: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add src/shared/api
git commit -m "feat: add post-only data source contract"
```

---

## Task 5: 构建 SchemaForm 和 SearchForm

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/src/shared/ui/schema-form/types.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/ui/schema-form/SchemaForm.vue`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/ui/search-form/SearchForm.vue`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/utils/object.ts`

- [ ] **Step 1: 定义表单 schema 类型**

`src/shared/ui/schema-form/types.ts`:

```ts
import type { FormItemRule } from 'naive-ui'
import type { Component } from 'vue'

export type SchemaFieldType =
  | 'input'
  | 'textarea'
  | 'password'
  | 'number'
  | 'select'
  | 'date'
  | 'datetime'
  | 'radio'
  | 'checkbox'
  | 'cascader'
  | 'upload'
  | 'rich-text'
  | 'custom'

export interface SchemaFieldOption {
  label: string
  value: string | number | boolean
}

export interface SchemaField {
  path: string
  label: string
  type: SchemaFieldType
  required?: boolean
  rules?: FormItemRule[]
  options?: SchemaFieldOption[]
  component?: Component
  props?: Record<string, unknown>
}

export interface SchemaFormExpose {
  validate: () => Promise<void>
  getFormValue: () => Record<string, unknown>
  resetFields: () => void
  setField: (path: string, value: unknown) => void
}
```

- [ ] **Step 2: 添加对象路径 helper**

`src/shared/utils/object.ts`:

```ts
export function setByPath(target: Record<string, unknown>, path: string, value: unknown) {
  target[path] = value
}

export function getByPath(target: Record<string, unknown>, path: string) {
  return target[path]
}
```

- [ ] **Step 3: 实现 SchemaForm**

每种支持的字段类型都要有明确的渲染分支。未内置支持的 custom 字段必须要求传入 `component`。

- [ ] **Step 4: 实现 SearchForm**

SearchForm wraps SchemaForm, emits `search` and `reset`, and passes normalized filter payload:

```ts
export interface SearchFormEmits {
  search: [filter: Record<string, unknown>]
  reset: []
}
```

- [ ] **Step 5: 添加聚焦测试**

测试需要覆盖：挂载 SchemaForm、设置字段、重置字段，并断言 `getFormValue()` 变化。
同时测试 SearchForm 提交后 emit 的 filter payload。

- [ ] **Step 6: 验证表单**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm run test
npm run build
```

预期：form tests pass and TypeScript sees the public expose methods.

- [ ] **Step 7: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add src/shared/ui/schema-form src/shared/ui/search-form src/shared/utils/object.ts
git commit -m "feat: add schema and search forms"
```

---

## Task 6: 构建 DataTable

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/src/shared/ui/data-table/types.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/ui/data-table/DataTable.vue`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/composables/usePagination.ts`

- [ ] **Step 1: 定义 DataTable 契约**

`src/shared/ui/data-table/types.ts`:

```ts
import type { DataTableColumns } from 'naive-ui'
import type { PageParams, PageResult } from '../../api/contract'

export interface DataTableRequest<TRecord, TFilter = Record<string, unknown>> {
  (params: PageParams<TFilter>): Promise<PageResult<TRecord>>
}

export interface DataTableProps<TRecord, TFilter = Record<string, unknown>> {
  columns: DataTableColumns<TRecord>
  request: DataTableRequest<TRecord, TFilter>
  rowKey: (row: TRecord) => string
  defaultFilter?: TFilter
  scrollX?: number
}
```

- [ ] **Step 2: 实现远程请求流程**

DataTable 必须在本地状态中维护 pagination、loading、filter、sorter 和 selection。
sorter 与 filter 必须进入传给 request 函数的 `PageParams`。

- [ ] **Step 3: 暴露表格方法**

Expose:

```ts
export interface DataTableExpose {
  reload: () => Promise<void>
  setFilter: (filter: Record<string, unknown>) => Promise<void>
  clearSelection: () => void
}
```

- [ ] **Step 4: 验证请求 payload**

添加单元测试：挂载带 request spy 的 DataTable，触发筛选和排序变化，并断言 request 收到
`{ page, limit, filter, sorter }`。

- [ ] **Step 5: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add src/shared/ui/data-table src/shared/composables/usePagination.ts
git commit -m "feat: add remote data table"
```

---

## Task 7: 构建 EditDialog 和 EditDrawer 工厂

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/src/shared/ui/edit-dialog/createEditDialog.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/ui/edit-drawer/createEditDrawer.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/composables/useAsyncAction.ts`

- [ ] **Step 1: 定义 async action helper**

`src/shared/composables/useAsyncAction.ts`:

```ts
import { ref } from 'vue'

export function useAsyncAction<TArgs extends unknown[], TResult>(action: (...args: TArgs) => Promise<TResult>) {
  const loading = ref(false)

  async function run(...args: TArgs) {
    loading.value = true
    try {
      return await action(...args)
    } finally {
      loading.value = false
    }
  }

  return { loading, run }
}
```

- [ ] **Step 2: 实现编辑工厂**

两个工厂都必须创建包含 SchemaForm 的 Naive UI dialog 或 drawer。提交 loading 时禁止关闭；
提交成功时 resolve；取消时 reject 或返回 `{ status: 'cancelled' }`。

- [ ] **Step 3: 验证提交锁定**

添加单元测试或组件测试：启动一个未 resolve 的提交 Promise，断言确认按钮处于 loading，
并且在 Promise settle 前关闭动作被阻止。

- [ ] **Step 4: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add src/shared/ui/edit-dialog src/shared/ui/edit-drawer src/shared/composables/useAsyncAction.ts
git commit -m "feat: add edit dialog and drawer factories"
```

---

## Task 8: 实现 Category Demo 功能

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/src/features/category/dto.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/category/model.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/category/mapper.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/category/api.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/category/mock.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/category/search.schema.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/category/edit.schema.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/category/columns.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/category/actions.ts`
- 修改：`/home/fuyu/starter/admin-starter/src/features/register-mocks.ts`
- 修改：`/home/fuyu/starter/admin-starter/src/pages/category/list.vue`

- [ ] **Step 1: 定义 DTO 和 model**

DTO 使用接口字段形状，model 使用页面友好的字段形状：

```ts
export interface CategoryDto {
  id: string
  name: string
  status: 0 | 1
  sort_order: number
  update_time: string
}

export type CategoryStatus = 'enabled' | 'disabled'

export interface Category {
  id: string
  name: string
  status: CategoryStatus
  sortOrder: number
  updatedAt: string
}
```

- [ ] **Step 2: 添加 mapper**

`mapCategoryDtoToModel()` 必须把 `status: 1` 转成 `enabled`，把 `status: 0` 转成
`disabled`，并把 `update_time` 转成 `updatedAt`。

- [ ] **Step 3: 添加 API 函数**

只暴露以下函数：

```ts
getCategoryPage(params)
saveCategory(payload)
deleteCategory(payload)
updateCategoryStatus(payload)
```

- [ ] **Step 4: 添加并注册 mock routes**

在 `src/features/category/mock.ts` 中注册 POST routes：

```ts
/category/page
/category/save
/category/delete
/category/update-status
```

mock 行为必须支持分页、按名称筛选、按 `sort_order` 或 `update_time` 排序、新增、编辑、删除和状态切换。

同时修改 `src/features/register-mocks.ts`，导入 category mock 注册函数并执行。页面仍然不得直接 import `mock.ts`。

- [ ] **Step 5: 添加 schemas、columns 和 actions**

Search schema includes `name` and `status`. Edit schema includes `name`, `status`, and `sortOrder`. Columns include name, status, sort order, updated time, and action column.

- [ ] **Step 6: 构建 category 页面**

`src/pages/category/list.vue` 必须组合 SearchForm、DataTable 和 EditDialog/EditDrawer。
它不得 import `dto.ts` 或 `mock.ts`。

- [ ] **Step 7: 验证 CRUD**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm run test
npm run build
```

Then start the app:

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm run dev
```

Manual expected result: `/category` can search, add, edit, delete, and toggle status using mock data.

- [ ] **Step 8: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add src/features/category src/pages/category/list.vue
git commit -m "feat: add category crud demo"
```

---

## Task 9: 添加 UploadField

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/src/shared/ui/upload-field/types.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/ui/upload-field/UploadField.vue`

- [ ] **Step 1: 定义上传结果**

`src/shared/ui/upload-field/types.ts`:

```ts
export interface UploadResult {
  url: string
  alt?: string
}

export interface UploadService {
  upload: (file: File) => Promise<UploadResult>
}
```

- [ ] **Step 2: 实现 UploadField**

UploadField 必须通过 props 接收注入的 upload service，emit `update:value`，
并避免绑定任何博客业务或后端特定上传 endpoint。

- [ ] **Step 3: 验证上传契约**

添加组件测试：使用 fake upload service 返回 `{ url: 'https://example.com/image.jpg', alt: 'Cover' }`，
并断言组件 emit 该值。

- [ ] **Step 4: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add src/shared/ui/upload-field
git commit -m "feat: add upload field"
```

---

## Task 10: 添加 RichTextField

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/src/shared/ui/rich-text-field/RichTextField.vue`

- [ ] **Step 1: 联网确认 CKEditor 包版本**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm view @ckeditor/ckeditor5-vue version
npm view ckeditor5 version
```

预期：npm 输出当前版本。

- [ ] **Step 2: 安装 CKEditor 包**

使用 Step 1 确认过的明确版本号，不要使用 `@latest`：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm install @ckeditor/ckeditor5-vue@<confirmed-version> ckeditor5@<confirmed-version>
```

- [ ] **Step 3: 实现 RichTextField**

暴露：

```ts
export interface RichTextFieldExpose {
  getContent: () => string
  clearContent: () => void
  addContent: (html: string) => void
}
```

支持 `v-model:value`、`defaultValue`、图片、表格、链接、源码编辑、HTML support、
Office 粘贴、Markdown 粘贴和 custom component 扩展点。不得包含 preview 包依赖、
博客业务 CTA 按钮、业务 renderer 或 `wordCount` console logging。

这是 v0.2 中风险最高的组件。实现前必须单独确认 CKEditor 插件可用性、构建方式、
授权边界和最终 bundle 体积；不要在 v0.1 中提前引入。

- [ ] **Step 4: 验证编辑器 wrapper**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm run build
```

预期：CKEditor imports compile and no business-specific code appears in `RichTextField.vue`.

- [ ] **Step 5: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add package.json package-lock.json src/shared/ui/rich-text-field/RichTextField.vue
git commit -m "feat: add rich text field"
```

---

## Task 11: 添加 I18nCopyTable

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/src/shared/ui/i18n-copy-table/I18nCopyTable.vue`

- [ ] **Step 1: 定义组件契约**

组件接收语言定义、必填语言 code 和文案列：

```ts
export interface I18nLanguage {
  code: string
  label: string
}

export interface I18nCopyColumn {
  key: string
  label: string
  required?: boolean
}

export type I18nCopyRow = Record<string, string>
```

- [ ] **Step 2: 实现校验和数据提取**

Expose:

```ts
export interface I18nCopyTableExpose {
  validate: () => Promise<void>
  getData: () => Record<string, Record<string, string>>
}
```

- [ ] **Step 3: 添加 mock 翻译入口**

添加 `translate` prop，类型为 `(source: string, targetLanguage: string) => Promise<string>`。
默认 mock 行为返回原文加目标语言 code 后缀。

- [ ] **Step 4: 验证必填语言校验**

添加测试：`en` 为必填语言、title 为空时，`validate()` 应 reject，并返回可读的校验信息。

- [ ] **Step 5: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add src/shared/ui/i18n-copy-table/I18nCopyTable.vue
git commit -m "feat: add i18n copy table"
```

---

## Task 12: 实现 Article Demo 功能

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/src/features/article/dto.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/article/model.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/article/mapper.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/article/api.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/article/mock.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/article/search.schema.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/article/edit.schema.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/article/columns.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/article/actions.ts`
- 创建：`/home/fuyu/starter/admin-starter/src/features/article/composables.ts`
- 修改：`/home/fuyu/starter/admin-starter/src/features/register-mocks.ts`
- 修改：`/home/fuyu/starter/admin-starter/src/pages/article/list.vue`
- 修改：`/home/fuyu/starter/admin-starter/src/pages/article/detail.vue`

- [ ] **Step 1: 定义 article DTO 和 model**

DTO 使用后端字段形状：

```ts
export interface ArticleDto {
  id: string
  title: string
  status: 0 | 1
  cover_url: string
  seo_title: string
  seo_description: string
  content_html: string
  i18n_copy: Record<string, Record<string, string>>
  update_time: string
}
```

Model 暴露页面友好的字段：

```ts
export type ArticleStatus = 'draft' | 'published'

export interface Article {
  id: string
  title: string
  status: ArticleStatus
  coverUrl: string
  seoTitle: string
  seoDescription: string
  contentHtml: string
  i18nCopy: Record<string, Record<string, string>>
  updatedAt: string
}
```

- [ ] **Step 2: 添加 article mapper**

Mapper 把 `status: 1` 转成 `published`，把 `status: 0` 转成 `draft`，
把 `cover_url` 转成 `coverUrl`，把 `content_html` 转成 `contentHtml`，并把
`update_time` 转成 `updatedAt`。

- [ ] **Step 3: 添加 API 函数**

只暴露以下函数：

```ts
getArticlePage(params)
getArticleDetail(params)
saveArticle(payload)
deleteArticle(payload)
updateArticleStatus(payload)
```

- [ ] **Step 4: 添加并注册 mock routes**

在 `src/features/article/mock.ts` 中注册 POST routes：

```ts
/article/page
/article/detail
/article/save
/article/delete
/article/update-status
```

mock 行为必须支持列表、搜索、详情、新增、编辑、删除、发布、下线、封面 URL、SEO 字段、
富文本 HTML 和多语言文案。

同时修改 `src/features/register-mocks.ts`，导入 article mock 注册函数并执行。页面仍然不得直接 import `mock.ts`。

- [ ] **Step 5: 构建 article 列表页**

Use SearchForm and DataTable. Actions include new, edit, detail, delete, publish, and unpublish. The page imports only feature API/actions/schema/columns/model files; it does not import DTO or mock files.

- [ ] **Step 6: 构建 article 详情页**

Render DescriptionTable for article metadata, image preview for cover URL, read-only rich HTML display, SEO fields, and I18nCopyTable data in read-only mode.

- [ ] **Step 7: 验证内容管理流程**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm run test
npm run build
npm run dev
```

Manual expected result: `/article` supports search, create, edit, detail view, cover upload mock, rich text editing, SEO editing, multilingual copy, publish, and unpublish.

- [ ] **Step 8: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add src/features/article src/pages/article/list.vue src/pages/article/detail.vue
git commit -m "feat: add article content demo"
```

---

## Task 13: 添加 DescriptionTable 和共享工具

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/src/shared/ui/description-table/DescriptionTable.vue`
- 创建：`/home/fuyu/starter/admin-starter/src/shared/utils/date.ts`

- [ ] **Step 1: 实现 DescriptionTable**

Accept items with `label`, `value`, and optional render component. Use this component in article detail so detail layout is not page-specific.

- [ ] **Step 2: 添加日期 helper**

`src/shared/utils/date.ts`:

```ts
export function formatDateTime(value: string | number | Date) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value))
}
```

- [ ] **Step 3: 验证使用方式**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm run build
```

预期：category and article pages compile with shared utilities.

- [ ] **Step 4: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add src/shared/ui/description-table src/shared/utils/date.ts
git commit -m "feat: add description table and date utility"
```

---

## Task 14: 添加 AI 约束文档

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/AGENTS.md`
- 创建：`/home/fuyu/starter/admin-starter/docs/ai/project-rules.md`
- 创建：`/home/fuyu/starter/admin-starter/docs/ai/module-generation.md`
- 创建：`/home/fuyu/starter/admin-starter/docs/ai/api-contract.md`
- 创建：`/home/fuyu/starter/admin-starter/docs/ai/ui-patterns.md`

- [ ] **Step 1: 创建根目录 `AGENTS.md`**

Include these rules verbatim:

```md
# AGENTS.md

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
```

- [ ] **Step 2: 创建 AI 文档**

`project-rules.md` explains page/feature/shared boundaries. `module-generation.md` explains how to copy category/article patterns. `api-contract.md` documents POST-only functions and `PageParams`, `PageResult`, `ApiResult`. `ui-patterns.md` documents SearchForm + DataTable and EditDialog/EditDrawer usage.

- [ ] **Step 3: 验证文档包含所有硬规则**

运行：

```bash
cd /home/fuyu/starter/admin-starter
rg "POST|DTO|mock|SearchForm|DataTable|EditDialog|nvm|联网" AGENTS.md docs/ai
```

预期：output contains every hard rule from the design document.

- [ ] **Step 4: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add AGENTS.md docs/ai
git commit -m "docs: add ai project rules"
```

---

## Task 15: 完成 README 和最终验证

**文件：**
- 创建：`/home/fuyu/starter/admin-starter/README.md`
- 修改：`/home/fuyu/starter/admin-starter/package.json`

- [ ] **Step 1: 编写 README**

README 必须包含：

- 这个 starter 是什么、不是什么。
- 技术栈。
- `VITE_DATA_SOURCE=mock` 和 `VITE_DATA_SOURCE=http` 的用法。
- POST-only API 约定。
- pages/features/shared 分层边界。
- category 和 article demo 说明。
- Node 命令的 nvm 前置加载要求。
- 依赖变更前必须联网查询最新版本的要求。

- [ ] **Step 2: 添加环境变量示例**

创建 `.env.example`：

```env
VITE_DATA_SOURCE=mock
VITE_API_BASE_URL=https://example.com/api
```

- [ ] **Step 3: 运行完整验证**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm run lint
npm run test
npm run build
```

预期：所有命令都以 code 0 退出。

- [ ] **Step 4: 手动浏览器验证**

运行：

```bash
cd /home/fuyu/starter/admin-starter
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh"
npm run dev
```

打开命令输出的本地 URL 并验证：

- `/category` 可以加载，CRUD 操作能修改 mock 数据。
- `/article` 可以加载，内容操作能修改 mock 数据。
- `/article/:id` 可以渲染详情数据。
- 排序和筛选能进入 request payload，可通过调试日志或 request spy 测试验证。

- [ ] **Step 5: 提交**

```bash
cd /home/fuyu/starter/admin-starter
git add README.md .env.example package.json
git commit -m "docs: finalize admin starter usage"
```

---

## 发布边界

### v0.1 CRUD 基座

完成 Task 1 到 Task 8，并完成 Task 14 中足够支撑 CRUD 生成的文档。这个版本可用于纯 CRUD 后台。

### v0.2 内容运营能力

完成 Task 9 到 Task 13。这个版本支持文章 / 内容管理、上传、富文本、SEO 和多语言文案。

### v0.3 内部可用性

完成 Task 15，并基于第一个从 starter 生成的真实模块扩展 AI 文档。

## 自检

### 规格覆盖

- starter 定位，不是框架或 CLI：由 README 和 AI 文档任务覆盖。
- Vue 3/Vite/TypeScript/Router/Pinia/Naive/Tailwind/Axios/VueUse/CKEditor 技术栈：由 Task 1、Task 2、Task 10 和 README 覆盖。
- 明确排除鉴权和权限：由不可违反的规则和 Task 14 覆盖。
- pages/features/shared 分层：由文件结构、Task 8、Task 12 和 Task 14 覆盖。
- POST-only API 和数据源 adapter：由 Task 4、Task 8 和 Task 12 覆盖。
- 可变 mock router 和 database：由 Task 4、Task 8 和 Task 12 覆盖。
- DTO/model/mapper 防腐层：由 Task 8 和 Task 12 覆盖。
- SchemaForm/SearchForm/DataTable/EditDialog/EditDrawer：由 Task 5 到 Task 7 覆盖。
- UploadField/RichTextField/I18nCopyTable/DescriptionTable：由 Task 9 到 Task 13 覆盖。
- category demo 和 article demo：由 Task 8 和 Task 12 覆盖。
- AI 约束文档：由 Task 14 覆盖。
- v0.1/v0.2/v0.3 顺序：由发布边界覆盖。

### 占位符检查

计划中允许出现 `<confirmed-version>`，但它只用于依赖版本写入前的明确占位，执行 Task 1
后必须替换为联网查询到的版本号。除此之外，不保留 TODO、TBD、未定义阶段名或延迟实现标记。

### 类型一致性

共享 API 契约一致使用 `PageParams`、`PageResult`、`ApiResult` 和 `DataSource`。
category 和 article 的 DTO/model mapper 规则刻意使用不同字段命名，避免页面偶然依赖 DTO 形状。
