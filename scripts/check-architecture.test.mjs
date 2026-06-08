import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { checkArchitecture } from './check-architecture.mjs'

async function createProject(files) {
  const rootDir = await mkdtemp(path.join(tmpdir(), 'admin-starter-architecture-'))

  await writeFile(path.join(rootDir, 'package.json'), JSON.stringify({
    dependencies: {
      vue: '^3.5.0',
    },
  }, null, 2))

  for (const [filePath, content] of Object.entries(files)) {
    const fullPath = path.join(rootDir, filePath)
    await mkdir(path.dirname(fullPath), { recursive: true })
    await writeFile(fullPath, content)
  }

  return rootDir
}

test('合法项目结构不会产生架构违规', async () => {
  const rootDir = await createProject({
    'src/pages/category/list.vue': `
      <script setup lang="ts">
      import { getCategoryPage } from '@/features/category/api'
      </script>
    `,
    'src/features/category/api.ts': `
      import type { ApiResult } from '@/shared/api/contract'
      import { dataSource } from '@/shared/api/request'
      import { unwrapApiResult } from '@/shared/api/contract'
      export async function getCategoryPage() {
        const result = await dataSource.post<ApiResult<boolean>>('/category/page', {})
        return unwrapApiResult<boolean>(result)
      }
    `,
    'src/features/category/mock.ts': `
      export function registerCategoryMockRoutes() {}
    `,
    'src/features/register-mocks.ts': `
      import { registerCategoryMockRoutes } from '@/features/category/mock'
      export function registerMocks() {
        registerCategoryMockRoutes()
      }
    `,
    'src/shared/api/data-source.ts': `
      export interface DataSource {
        post(url: string, payload?: unknown): Promise<unknown>
      }
    `,
  })

  const result = await checkArchitecture({ rootDir })

  assert.equal(result.ok, true)
  assert.deepEqual(result.violations, [])
})

test('页面直接访问 DTO、mock、数据源或业务 URL 时报告违规', async () => {
  const rootDir = await createProject({
    'src/pages/category/list.vue': `
      <script setup lang="ts">
      import type { CategoryDto } from '@/features/category/dto'
      import { registerCategoryMockRoutes } from '@/features/category/mock'
      import { dataSource } from '@/shared/api/request'
      const url = '/category/page'
      </script>
    `,
    'src/features/category/api.ts': `
      import { dataSource } from '@/shared/api/request'
      export function getCategoryPage() {
        return dataSource.post('/category/page', {})
      }
    `,
    'src/features/category/mock.ts': `
      export function registerCategoryMockRoutes() {}
    `,
    'src/features/register-mocks.ts': `
      import { registerCategoryMockRoutes } from '@/features/category/mock'
      export function registerMocks() {
        registerCategoryMockRoutes()
      }
    `,
  })

  const result = await checkArchitecture({ rootDir })
  const messages = result.violations.map(item => item.message)

  assert.equal(result.ok, false)
  assert.ok(messages.some(message => message.includes('页面不得直接 import DTO')))
  assert.ok(messages.some(message => message.includes('页面不得直接 import mock')))
  assert.ok(messages.some(message => message.includes('页面不得直接 import 数据源')))
  assert.ok(messages.some(message => message.includes('页面不得散写业务请求 URL')))
})

test('业务 API 使用非 POST 数据源方法时报告违规', async () => {
  const rootDir = await createProject({
    'src/features/category/api.ts': `
      import { dataSource } from '@/shared/api/request'
      export function getCategoryPage() {
        return dataSource.get('/category/page')
      }
    `,
    'src/features/category/mock.ts': `
      export function registerCategoryMockRoutes() {}
    `,
    'src/features/register-mocks.ts': `
      import { registerCategoryMockRoutes } from '@/features/category/mock'
      export function registerMocks() {
        registerCategoryMockRoutes()
      }
    `,
  })

  const result = await checkArchitecture({ rootDir })

  assert.equal(result.ok, false)
  assert.ok(result.violations.some(item => item.message.includes('业务 API 只能通过 DataSource.post()')))
})

test('业务 API 未解包 ApiResult、直接读取 data 或暴露 DTO 时报告违规', async () => {
  const rootDir = await createProject({
    'src/features/category/api.ts': `
      import type { ApiResult } from '@/shared/api/contract'
      import type { CategoryDto } from './dto'
      import { dataSource } from '@/shared/api/request'
      export async function getCategoryPage(): Promise<CategoryDto> {
        const result = await dataSource.post<ApiResult<CategoryDto>>('/category/page', {})
        return result.data
      }
    `,
    'src/features/category/mock.ts': `
      export function registerCategoryMockRoutes() {}
    `,
    'src/features/register-mocks.ts': `
      import { registerCategoryMockRoutes } from '@/features/category/mock'
      export function registerMocks() {
        registerCategoryMockRoutes()
      }
    `,
  })

  const result = await checkArchitecture({ rootDir })
  const messages = result.violations.map(item => item.message)

  assert.equal(result.ok, false)
  assert.ok(messages.some(message => message.includes('业务 API 必须使用 unwrapApiResult() 解包 ApiResult')))
  assert.ok(messages.some(message => message.includes('业务 API 不得直接读取 ApiResult.data')))
  assert.ok(messages.some(message => message.includes('业务 API 返回类型不得暴露 DTO')))
})

test('shared 反向依赖页面或业务模块时报告违规', async () => {
  const rootDir = await createProject({
    'src/shared/ui/Demo.ts': `
      import { getCategoryPage } from '@/features/category/api'
      import LoginPage from '@/pages/login/index.vue'
      export const demo = [getCategoryPage, LoginPage]
    `,
  })

  const result = await checkArchitecture({ rootDir })
  const messages = result.violations.map(item => item.message)

  assert.equal(result.ok, false)
  assert.ok(messages.some(message => message.includes('shared 不得依赖 features')))
  assert.ok(messages.some(message => message.includes('shared 不得依赖 pages')))
})

test('feature 模块之间互相依赖时报告违规', async () => {
  const rootDir = await createProject({
    'src/features/category/api.ts': `
      import { getArticlePage } from '@/features/article/api'
      export function getCategoryPage() {
        return getArticlePage()
      }
    `,
  })

  const result = await checkArchitecture({ rootDir })

  assert.equal(result.ok, false)
  assert.ok(result.violations.some(item => item.message.includes('feature 模块不得依赖其他 feature 模块')))
})

test('mock 未注册、latest 版本和权限关键字会报告违规', async () => {
  const rootDir = await createProject({
    'package.json': JSON.stringify({
      dependencies: {
        vue: 'latest',
      },
    }),
    'src/features/category/mock.ts': `
      export function registerCategoryMockRoutes() {}
    `,
    'src/features/register-mocks.ts': `
      export function registerMocks() {}
    `,
    'src/app/menu/index.ts': `
      const role = 'admin'
      export const menu = role ? [] : []
    `,
  })

  const result = await checkArchitecture({ rootDir })
  const messages = result.violations.map(item => item.message)

  assert.equal(result.ok, false)
  assert.ok(messages.some(message => message.includes('mock 必须在 register-mocks.ts 注册')))
  assert.ok(messages.some(message => message.includes('package.json 不得使用 latest')))
  assert.ok(messages.some(message => message.includes('不得新增权限相关字段或裁剪逻辑')))
})
