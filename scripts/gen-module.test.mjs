import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

import { generateModule } from './gen-module.mjs'

async function createRoot() {
  const rootDir = await mkdtemp(path.join(tmpdir(), 'admin-starter-module-'))
  await mkdir(path.join(rootDir, 'src/features'), { recursive: true })
  await mkdir(path.join(rootDir, 'src/pages'), { recursive: true })

  return rootDir
}

async function read(rootDir, filePath) {
  return readFile(path.join(rootDir, filePath), 'utf8')
}

test('生成普通 CRUD 模块骨架和注册提示', async () => {
  const rootDir = await createRoot()

  const result = await generateModule({
    rootDir,
    name: 'productCategory',
    type: 'crud',
    route: '/product-category',
    menuTitle: '商品分类',
  })

  assert.equal(result.moduleName, 'product-category')
  assert.equal(result.routePath, '/product-category')
  assert.deepEqual(result.reminders, [
    '在 src/app/router/index.ts 注册 /product-category 路由。',
    '在 src/app/menu/index.ts 增加“商品分类”菜单。',
    '在 src/features/register-mocks.ts 注册 registerProductCategoryMockRoutes()。',
  ])

  const dto = await read(rootDir, 'src/features/product-category/dto.ts')
  const api = await read(rootDir, 'src/features/product-category/api.ts')
  const page = await read(rootDir, 'src/pages/product-category/list.vue')
  const mapperTest = await read(rootDir, 'src/features/product-category/mapper.test.ts')
  const mockTest = await read(rootDir, 'src/features/product-category/mock.test.ts')

  assert.match(dto, /export interface ProductCategoryDto/)
  assert.match(api, /unwrapApiResult/)
  assert.doesNotMatch(api, /result\.data/)
  assert.match(page, /商品分类/)
  assert.match(page, /getProductCategoryPage/)
  assert.match(mapperTest, /mapProductCategoryDtoToModel/)
  assert.match(mockTest, /'\/product-category\/page'/)
})

test('内容运营模块带 detail 参数时生成详情页骨架', async () => {
  const rootDir = await createRoot()

  const result = await generateModule({
    rootDir,
    name: 'ArticleTopic',
    type: 'content',
    route: '/article-topic',
    menuTitle: '专题',
    detail: true,
  })

  const detail = await read(rootDir, 'src/pages/article-topic/detail.vue')

  assert.ok(result.reminders.some(item => item.includes('/article-topic/:id')))
  assert.match(detail, /getArticleTopicDetail/)
  assert.match(detail, /专题详情/)
})

test('生成器拒绝非法参数', async () => {
  const rootDir = await createRoot()

  await assert.rejects(
    () => generateModule({ rootDir, name: '', type: 'crud', route: '/demo', menuTitle: '演示' }),
    /--name 不能为空/,
  )
  await assert.rejects(
    () => generateModule({ rootDir, name: 'demo', type: 'table', route: '/demo', menuTitle: '演示' }),
    /--type 只能是 crud 或 content/,
  )
  await assert.rejects(
    () => generateModule({ rootDir, name: 'demo', type: 'crud', route: 'demo', menuTitle: '演示' }),
    /--route 必须以 \/ 开头/,
  )
  await assert.rejects(
    () => generateModule({ rootDir, name: 'demo', type: 'crud', route: '/demo', menuTitle: '' }),
    /--menu-title 不能为空/,
  )
})
