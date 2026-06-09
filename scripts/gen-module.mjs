import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const VALID_TYPES = new Set(['crud', 'content'])

export async function generateModule(options) {
  const normalized = normalizeOptions(options)
  const files = createFiles(normalized)

  for (const [filePath, content] of Object.entries(files)) {
    const fullPath = path.join(normalized.rootDir, filePath)
    await mkdir(path.dirname(fullPath), { recursive: true })
    await writeFile(fullPath, content)
  }

  return {
    moduleName: normalized.moduleName,
    routePath: normalized.route,
    reminders: createReminders(normalized),
  }
}

function normalizeOptions(options) {
  const rootDir = options.rootDir ?? process.cwd()
  const moduleName = normalizeModuleName(options.name ?? '')
  const type = options.type
  const route = options.route
  const menuTitle = options.menuTitle

  if (!moduleName)
    throw new Error('--name 不能为空。')

  if (!VALID_TYPES.has(type))
    throw new Error('--type 只能是 crud 或 content。')

  if (typeof route !== 'string' || !route.startsWith('/'))
    throw new Error('--route 必须以 / 开头。')

  if (typeof menuTitle !== 'string' || menuTitle.trim().length === 0)
    throw new Error('--menu-title 不能为空。')

  if (options.detail && type !== 'content')
    throw new Error('--detail 只能用于 content 模块。')

  return {
    rootDir,
    moduleName,
    type,
    route,
    menuTitle: menuTitle.trim(),
    detail: Boolean(options.detail),
    names: createNames(moduleName),
  }
}

function normalizeModuleName(value) {
  return String(value)
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[_\s]+/g, '-')
    .replace(/[^a-zA-Z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
}

function createNames(moduleName) {
  const words = moduleName.split('-').filter(Boolean)
  const pascal = words.map(capitalize).join('')
  const camel = `${words[0]}${words.slice(1).map(capitalize).join('')}`

  return {
    pascal,
    camel,
    dto: `${pascal}Dto`,
    model: pascal,
    filter: `${pascal}Filter`,
    form: `${pascal}Form`,
  }
}

function capitalize(value) {
  return `${value.slice(0, 1).toUpperCase()}${value.slice(1)}`
}

function createFiles(options) {
  const featureDir = `src/features/${options.moduleName}`
  const pageDir = `src/pages/${options.moduleName}`
  const files = {
    [`${featureDir}/dto.ts`]: dtoTemplate(options),
    [`${featureDir}/model.ts`]: modelTemplate(options),
    [`${featureDir}/mapper.ts`]: mapperTemplate(options),
    [`${featureDir}/api.ts`]: apiTemplate(options),
    [`${featureDir}/mock.ts`]: mockTemplate(options),
    [`${featureDir}/search.schema.ts`]: searchSchemaTemplate(options),
    [`${featureDir}/edit.schema.ts`]: editSchemaTemplate(options),
    [`${featureDir}/columns.ts`]: columnsTemplate(options),
    [`${featureDir}/actions.ts`]: actionsTemplate(options),
    [`${featureDir}/mapper.test.ts`]: mapperTestTemplate(options),
    [`${featureDir}/mock.test.ts`]: mockTestTemplate(options),
    [`${pageDir}/list.vue`]: listPageTemplate(options),
  }

  if (options.type === 'content' && options.detail)
    files[`${pageDir}/detail.vue`] = detailPageTemplate(options)

  return files
}

function dtoTemplate({ names }) {
  return `export interface ${names.dto} {
  id: number
  name: string
  sort_order: number
  status: 0 | 1
  update_time: string
}

export interface Save${names.dto}Payload {
  id?: number
  name: string
  sort_order: number
  status: 0 | 1
}

export interface Delete${names.pascal}Payload {
  id: number
}

export interface Update${names.pascal}StatusPayload {
  id: number
  status: 0 | 1
}

export interface ${names.pascal}DetailPayload {
  id: number
}
`
}

function modelTemplate({ names }) {
  return `export interface ${names.model} {
  id: number
  name: string
  sortOrder: number
  status: 'enabled' | 'disabled'
  updatedAt: string
}

export interface ${names.filter} {
  keyword?: string
  status?: ${names.model}['status']
}

export interface ${names.form} {
  id?: number
  name: string
  sortOrder: number
  status: ${names.model}['status']
}
`
}

function mapperTemplate({ names }) {
  return `import type { ${names.dto}, Save${names.dto}Payload } from './dto'
import type { ${names.form}, ${names.model} } from './model'

export function map${names.pascal}DtoToModel(dto: ${names.dto}): ${names.model} {
  return {
    id: dto.id,
    name: dto.name,
    sortOrder: dto.sort_order,
    status: dto.status === 1 ? 'enabled' : 'disabled',
    updatedAt: dto.update_time,
  }
}

export function map${names.pascal}FormToSavePayload(form: ${names.form}): Save${names.dto}Payload {
  return {
    id: form.id,
    name: form.name,
    sort_order: form.sortOrder,
    status: map${names.pascal}StatusToDto(form.status),
  }
}

export function map${names.pascal}StatusToDto(status: ${names.model}['status']): 0 | 1 {
  return status === 'enabled' ? 1 : 0
}
`
}

function apiTemplate({ moduleName, names }) {
  return `import type { ApiResult, PageParams, PageResult } from '@/shared/api/contract'

import type { Delete${names.pascal}Payload, ${names.pascal}DetailPayload, ${names.dto}, Update${names.pascal}StatusPayload } from './dto'
import type { ${names.filter}, ${names.form}, ${names.model} } from './model'

import { unwrapApiResult } from '@/shared/api/contract'
import { dataSource } from '@/shared/api/request'
import { map${names.pascal}DtoToModel, map${names.pascal}FormToSavePayload, map${names.pascal}StatusToDto } from './mapper'

export async function get${names.pascal}Page(params: PageParams<${names.filter}>): Promise<PageResult<${names.model}>> {
  const result = await dataSource.post<ApiResult<PageResult<${names.dto}>>, PageParams<${names.filter}>>('/${moduleName}/page', params)
  const data = unwrapApiResult<PageResult<${names.dto}>>(result)

  return {
    list: data.list.map(map${names.pascal}DtoToModel),
    total: data.total,
  }
}

export async function get${names.pascal}Detail(payload: ${names.pascal}DetailPayload): Promise<${names.model}> {
  const result = await dataSource.post<ApiResult<${names.dto}>, ${names.pascal}DetailPayload>('/${moduleName}/detail', payload)

  return map${names.pascal}DtoToModel(unwrapApiResult<${names.dto}>(result))
}

export async function save${names.pascal}(form: ${names.form}): Promise<${names.model}> {
  const result = await dataSource.post<ApiResult<${names.dto}>, ReturnType<typeof map${names.pascal}FormToSavePayload>>(
    '/${moduleName}/save',
    map${names.pascal}FormToSavePayload(form),
  )

  return map${names.pascal}DtoToModel(unwrapApiResult<${names.dto}>(result))
}

export async function delete${names.pascal}(payload: Delete${names.pascal}Payload): Promise<boolean> {
  const result = await dataSource.post<ApiResult<boolean>, Delete${names.pascal}Payload>('/${moduleName}/delete', payload)

  return unwrapApiResult<boolean>(result)
}

export async function update${names.pascal}Status(payload: { id: number, status: ${names.model}['status'] }): Promise<${names.model}> {
  const result = await dataSource.post<ApiResult<${names.dto}>, Update${names.pascal}StatusPayload>('/${moduleName}/update-status', {
    id: payload.id,
    status: map${names.pascal}StatusToDto(payload.status),
  })

  return map${names.pascal}DtoToModel(unwrapApiResult<${names.dto}>(result))
}
`
}

function mockTemplate({ moduleName, names }) {
  return `import type { ApiResult, PageParams, PageResult } from '@/shared/api/contract'

import type { Delete${names.pascal}Payload, ${names.pascal}DetailPayload, ${names.dto}, Save${names.dto}Payload, Update${names.pascal}StatusPayload } from './dto'

import { createMockTable } from '@/shared/api/adapters/mock/database'
import { registerMockRoute } from '@/shared/api/adapters/mock/router'

const table = createMockTable<${names.dto}>([
  {
    id: 1,
    name: '默认${names.pascal}',
    sort_order: 10,
    status: 1,
    update_time: '2026-01-01 10:00:00',
  },
])

export function register${names.pascal}MockRoutes() {
  table.reset()

  registerMockRoute<PageParams, ApiResult<PageResult<${names.dto}>>>('/${moduleName}/page', (params) => {
    const keyword = typeof params.filter?.keyword === 'string' ? params.filter.keyword : ''
    const list = table.list().filter(item => keyword ? item.name.includes(keyword) : true)

    return {
      code: 0,
      message: 'ok',
      data: {
        list,
        total: list.length,
      },
    }
  })

  registerMockRoute<${names.pascal}DetailPayload, ApiResult<${names.dto}>>('/${moduleName}/detail', (payload) => {
    const row = table.find(payload.id)

    if (!row)
      throw new Error('${names.pascal} not found')

    return {
      code: 0,
      message: 'ok',
      data: row,
    }
  })

  registerMockRoute<Save${names.dto}Payload, ApiResult<${names.dto}>>('/${moduleName}/save', (payload) => ({
    code: 0,
    message: 'ok',
    data: payload.id
      ? table.update(payload.id, payload) ?? table.insert({
          ...payload,
          update_time: '2026-01-01 10:00:00',
        })
      : table.insert({
          ...payload,
          update_time: '2026-01-01 10:00:00',
        }),
  }))

  registerMockRoute<Delete${names.pascal}Payload, ApiResult<boolean>>('/${moduleName}/delete', payload => ({
    code: 0,
    message: 'ok',
    data: table.remove(payload.id),
  }))

  registerMockRoute<Update${names.pascal}StatusPayload, ApiResult<${names.dto}>>('/${moduleName}/update-status', (payload) => {
    const row = table.update(payload.id, { status: payload.status })

    if (!row)
      throw new Error('${names.pascal} not found')

    return {
      code: 0,
      message: 'ok',
      data: row,
    }
  })
}
`
}

function searchSchemaTemplate({ names }) {
  return `import type { SchemaFormItem } from '@/shared/ui/schema-form/types'

export const ${names.camel}SearchSchema: SchemaFormItem[] = [
  {
    type: 'input',
    path: 'keyword',
    label: '关键词',
  },
  {
    type: 'select',
    path: 'status',
    label: '状态',
    options: [
      { label: '启用', value: 'enabled' },
      { label: '禁用', value: 'disabled' },
    ],
  },
]
`
}

function editSchemaTemplate({ names }) {
  return `import type { SchemaFormItem } from '@/shared/ui/schema-form/types'

export const ${names.camel}EditSchema: SchemaFormItem[] = [
  {
    type: 'input',
    path: 'name',
    label: '名称',
    required: true,
  },
  {
    type: 'number',
    path: 'sortOrder',
    label: '排序',
    required: true,
    min: 0,
    precision: 0,
  },
  {
    type: 'radio',
    path: 'status',
    label: '状态',
    required: true,
    options: [
      { label: '启用', value: 'enabled' },
      { label: '禁用', value: 'disabled' },
    ],
  },
]
`
}

function columnsTemplate({ names }) {
  return `import type { CrudTableColumns } from '@/shared/ui/data-table/types'

import type { ${names.model} } from './model'

import { NButton, NSpace, NTag } from 'naive-ui'
import { h } from 'vue'
import { get${names.pascal}StatusText } from './actions'

export interface ${names.pascal}ColumnActions {
  edit(row: ${names.model}): void
  remove(row: ${names.model}): void
  toggleStatus(row: ${names.model}): void
}

export function create${names.pascal}Columns(actions: ${names.pascal}ColumnActions): CrudTableColumns<${names.model}> {
  return [
    {
      title: '名称',
      key: 'name',
    },
    {
      title: '状态',
      key: 'status',
      render(row) {
        return h(NTag, {
          type: row.status === 'enabled' ? 'success' : 'default',
          bordered: false,
        }, {
          default: () => get${names.pascal}StatusText(row.status),
        })
      },
    },
    {
      title: '操作',
      key: 'actions',
      width: 220,
      render(row) {
        return h(NSpace, {}, {
          default: () => [
            h(NButton, { size: 'small', onClick: () => actions.edit(row) }, { default: () => '编辑' }),
            h(NButton, { size: 'small', onClick: () => actions.toggleStatus(row) }, { default: () => row.status === 'enabled' ? '禁用' : '启用' }),
            h(NButton, { size: 'small', type: 'error', onClick: () => actions.remove(row) }, { default: () => '删除' }),
          ],
        })
      },
    },
  ]
}
`
}

function actionsTemplate({ names }) {
  return `import type { ${names.model} } from './model'

export function get${names.pascal}StatusText(status: ${names.model}['status']) {
  return status === 'enabled' ? '启用' : '禁用'
}

export function getNext${names.pascal}Status(row: ${names.model}): ${names.model}['status'] {
  return row.status === 'enabled' ? 'disabled' : 'enabled'
}
`
}

function mapperTestTemplate({ names }) {
  return `import { describe, expect, it } from 'vitest'

import { map${names.pascal}DtoToModel, map${names.pascal}FormToSavePayload } from './mapper'

describe('${names.pascal} mapper', () => {
  it('将 DTO 转换为页面 model', () => {
    expect(map${names.pascal}DtoToModel({
      id: 1,
      name: '演示',
      sort_order: 10,
      status: 1,
      update_time: '2026-01-01 10:00:00',
    })).toEqual({
      id: 1,
      name: '演示',
      sortOrder: 10,
      status: 'enabled',
      updatedAt: '2026-01-01 10:00:00',
    })
  })

  it('将表单转换为保存 payload', () => {
    expect(map${names.pascal}FormToSavePayload({
      id: 1,
      name: '演示',
      sortOrder: 10,
      status: 'disabled',
    })).toEqual({
      id: 1,
      name: '演示',
      sort_order: 10,
      status: 0,
    })
  })
})
`
}

function mockTestTemplate({ moduleName, names }) {
  return `import { describe, expect, it, beforeEach } from 'vitest'

import type { ApiResult, PageResult } from '@/shared/api/contract'
import type { ${names.dto} } from './dto'

import { clearMockRoutes, dispatchMockRoute } from '@/shared/api/adapters/mock/router'
import { register${names.pascal}MockRoutes } from './mock'

describe('${names.pascal} mock', () => {
  beforeEach(() => {
    clearMockRoutes()
    register${names.pascal}MockRoutes()
  })

  it('返回分页 DTO 数据', async () => {
    const result = await dispatchMockRoute<unknown, ApiResult<PageResult<${names.dto}>>>('/${moduleName}/page', {
      page: 1,
      limit: 10,
    })

    expect(result.data.total).toBeGreaterThan(0)
    expect(result.data.list[0]).toHaveProperty('sort_order')
  })
})
`
}

function listPageTemplate({ names, menuTitle }) {
  return `<script setup lang="ts">
import type { SchemaFormValue } from '@/shared/ui/schema-form/types'
import type { DataTableExpose } from '@/shared/ui/data-table/types'

import type { ${names.filter}, ${names.form}, ${names.model} } from '@/features/${namesToModuleName(names)}/model'

import { NButton, NCard, NModal, NSpace, useDialog, useMessage } from 'naive-ui'
import { computed, ref } from 'vue'

import { delete${names.pascal}, get${names.pascal}Page, save${names.pascal}, update${names.pascal}Status } from '@/features/${namesToModuleName(names)}/api'
import { getNext${names.pascal}Status } from '@/features/${namesToModuleName(names)}/actions'
import { create${names.pascal}Columns } from '@/features/${namesToModuleName(names)}/columns'
import { ${names.camel}EditSchema } from '@/features/${namesToModuleName(names)}/edit.schema'
import { ${names.camel}SearchSchema } from '@/features/${namesToModuleName(names)}/search.schema'
import { getErrorMessage } from '@/shared/utils/error'
import DataTable from '@/shared/ui/data-table/DataTable.vue'
import SchemaForm from '@/shared/ui/schema-form/SchemaForm.vue'
import SearchForm from '@/shared/ui/search-form/SearchForm.vue'

const message = useMessage()
const dialog = useDialog()
const tableRef = ref<DataTableExpose | null>(null)
const formRef = ref<InstanceType<typeof SchemaForm> | null>(null)
const modalVisible = ref(false)
const editingRow = ref<${names.model} | null>(null)
const formValue = ref<SchemaFormValue>(createDefaultForm())
const saving = ref(false)

const modalTitle = computed(() => editingRow.value ? '编辑${menuTitle}' : '新增${menuTitle}')

const columns = create${names.pascal}Columns({
  edit: openEdit,
  remove: confirmRemove,
  toggleStatus: handleToggleStatus,
})

function createDefaultForm(): SchemaFormValue {
  return {
    name: '',
    sortOrder: 10,
    status: 'enabled',
  }
}

function openCreate() {
  editingRow.value = null
  formValue.value = createDefaultForm()
  modalVisible.value = true
}

function openEdit(row: ${names.model}) {
  editingRow.value = row
  formValue.value = {
    id: row.id,
    name: row.name,
    sortOrder: row.sortOrder,
    status: row.status,
  }
  modalVisible.value = true
}

async function handleSearch(filter: SchemaFormValue) {
  await tableRef.value?.setFilter(filter as ${names.filter})
}

async function handleSave() {
  if (saving.value)
    return

  saving.value = true

  try {
    const value = await formRef.value?.validate()

    if (!value)
      return

    await save${names.pascal}(normalizeFormValue(value))
    modalVisible.value = false
    message.success('保存成功')
    await tableRef.value?.reload()
  }
  catch (error) {
    message.error(getErrorMessage(error, '保存失败，请稍后重试'))
  }
  finally {
    saving.value = false
  }
}

function confirmRemove(row: ${names.model}) {
  dialog.warning({
    title: '确认删除',
    content: \`确定删除「\${row.name}」吗？\`,
    positiveText: '删除',
    negativeText: '取消',
    async onPositiveClick() {
      await delete${names.pascal}({ id: row.id })
      message.success('删除成功')
      await tableRef.value?.reload()
    },
  })
}

async function handleToggleStatus(row: ${names.model}) {
  await update${names.pascal}Status({
    id: row.id,
    status: getNext${names.pascal}Status(row),
  })
  message.success('状态已更新')
  await tableRef.value?.reload()
}

function normalizeFormValue(value: SchemaFormValue): ${names.form} {
  return {
    id: typeof value.id === 'number' ? value.id : undefined,
    name: String(value.name ?? ''),
    sortOrder: Number(value.sortOrder ?? 0),
    status: value.status === 'disabled' ? 'disabled' : 'enabled',
  }
}
</script>

<template>
  <section class="space-y-4">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl font-semibold text-slate-950">
          ${menuTitle}
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          模块骨架示例，请按业务字段补充 DTO、mapper、schema 和测试。
        </p>
      </div>
      <NButton type="primary" @click="openCreate">
        新增${menuTitle}
      </NButton>
    </div>

    <NCard :bordered="false" content-class="space-y-4">
      <SearchForm :items="${names.camel}SearchSchema" @search="handleSearch" />
      <DataTable ref="tableRef" :columns="columns" :request="get${names.pascal}Page" />
    </NCard>

    <NModal v-model:show="modalVisible" :mask-closable="false" :close-on-esc="!saving">
      <NCard style="width: min(520px, calc(100vw - 32px));" :title="modalTitle" :bordered="false">
        <SchemaForm ref="formRef" :value="formValue" :items="${names.camel}EditSchema" />
        <template #footer>
          <NSpace justify="end">
            <NButton :disabled="saving" @click="modalVisible = false">
              取消
            </NButton>
            <NButton type="primary" :loading="saving" @click="handleSave">
              保存
            </NButton>
          </NSpace>
        </template>
      </NCard>
    </NModal>
  </section>
</template>
`
}

function detailPageTemplate({ names, menuTitle }) {
  return `<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { NCard, NSpin } from 'naive-ui'

import type { ${names.model} } from '@/features/${namesToModuleName(names)}/model'

import { get${names.pascal}Detail } from '@/features/${namesToModuleName(names)}/api'

const route = useRoute()
const loading = ref(false)
const row = ref<${names.model} | null>(null)

onMounted(() => {
  void loadDetail()
})

async function loadDetail() {
  loading.value = true

  try {
    row.value = await get${names.pascal}Detail({ id: Number(route.params.id) })
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <NSpin :show="loading">
    <NCard v-if="row" title="${menuTitle}详情" :bordered="false">
      <p class="text-sm text-slate-500">
        {{ row.name }}
      </p>
    </NCard>
  </NSpin>
</template>
`
}

function namesToModuleName(names) {
  return names.pascal
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
}

function createReminders(options) {
  const reminders = [
    `在 src/app/router/index.ts 注册 ${options.route} 路由。`,
    `在 src/app/menu/index.ts 增加“${options.menuTitle}”菜单。`,
    `在 src/features/register-mocks.ts 注册 register${options.names.pascal}MockRoutes()。`,
  ]

  if (options.type === 'content' && options.detail)
    reminders.push(`如需详情页，在 src/app/router/index.ts 注册 ${options.route}/:id 路由。`)

  return reminders
}

function parseCliArgs(argv) {
  const result = {}

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]

    if (arg === '--detail') {
      result.detail = true
      continue
    }

    if (!arg.startsWith('--'))
      continue

    const key = arg.slice(2).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
    result[key] = argv[index + 1]
    index += 1
  }

  return result
}

async function runCli() {
  const result = await generateModule(parseCliArgs(process.argv.slice(2)))

  console.log(`已生成模块：${result.moduleName}`)
  console.log('后续注册提示：')

  for (const reminder of result.reminders)
    console.log(`- ${reminder}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await runCli()
