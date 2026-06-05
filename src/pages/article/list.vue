<script setup lang="ts">
import type { SchemaFormValue } from '@/shared/ui/schema-form/types'
import type { DataTableExpose } from '@/shared/ui/data-table/types'

import type { Article, ArticleEditFormValue, ArticleFilter, ArticleForm } from '@/features/article/model'
import type { UploadValue } from '@/shared/ui/upload-field/types'

import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NCard, NDrawer, NDrawerContent, NSpace, useDialog, useMessage } from 'naive-ui'

import { deleteArticle, getArticlePage, saveArticle, updateArticleStatus } from '@/features/article/api'
import { getNextArticleStatus } from '@/features/article/actions'
import { createArticleColumns } from '@/features/article/columns'
import { articleEditSchema } from '@/features/article/edit.schema'
import { articleSearchSchema } from '@/features/article/search.schema'
import DataTable from '@/shared/ui/data-table/DataTable.vue'
import SchemaForm from '@/shared/ui/schema-form/SchemaForm.vue'
import SearchForm from '@/shared/ui/search-form/SearchForm.vue'

const router = useRouter()
const message = useMessage()
const dialog = useDialog()
const tableRef = ref<DataTableExpose | null>(null)
const formRef = ref<InstanceType<typeof SchemaForm> | null>(null)
const drawerVisible = ref(false)
const editingArticle = ref<Article | null>(null)
const formValue = ref<SchemaFormValue>(createDefaultForm())
const saving = ref(false)

const drawerTitle = computed(() => editingArticle.value ? '编辑文章' : '新增文章')

const columns = createArticleColumns({
  detail: row => router.push(`/article/${row.id}`),
  edit: openEdit,
  remove: confirmRemove,
  toggleStatus: handleToggleStatus,
})

function createDefaultForm(): ArticleEditFormValue {
  return {
    title: '',
    category: '默认分类',
    cover: {
      url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=960&q=80',
      alt: '默认封面',
      name: '默认封面',
    },
    summary: '',
    seoTitle: '',
    seoDescription: '',
    contentHtml: '<p>请输入正文内容。</p>',
    i18nCopy: {
      'zh-CN': { title: '', summary: '' },
      'en-US': { title: '', summary: '' },
    },
    sortOrder: 10,
    status: 'draft',
  }
}

function openCreate() {
  editingArticle.value = null
  formValue.value = createDefaultForm()
  drawerVisible.value = true
}

function openEdit(row: Article) {
  editingArticle.value = row
  formValue.value = {
    id: row.id,
    title: row.title,
    category: row.category,
    cover: {
      url: row.coverUrl,
      alt: row.title,
      name: row.title,
    },
    summary: row.summary,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    contentHtml: row.contentHtml,
    i18nCopy: row.i18nCopy,
    sortOrder: row.sortOrder,
    status: row.status,
  }
  drawerVisible.value = true
}

async function handleSearch(filter: SchemaFormValue) {
  await tableRef.value?.setFilter(filter as ArticleFilter)
}

async function handleSave() {
  if (saving.value)
    return

  saving.value = true

  try {
    const value = await formRef.value?.validate()

    if (!value)
      return

    await saveArticle(normalizeFormValue(value))
    drawerVisible.value = false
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

function handleCancel() {
  if (saving.value)
    return

  drawerVisible.value = false
}

function confirmRemove(row: Article) {
  dialog.warning({
    title: '确认删除',
    content: `确定删除「${row.title}」吗？`,
    positiveText: '删除',
    negativeText: '取消',
    async onPositiveClick() {
      await deleteArticle({ id: row.id })
      message.success('删除成功')
      await tableRef.value?.reload()
    },
  })
}

async function handleToggleStatus(row: Article) {
  await updateArticleStatus({
    id: row.id,
    status: getNextArticleStatus(row),
  })
  message.success('状态已更新')
  await tableRef.value?.reload()
}

function normalizeFormValue(value: SchemaFormValue): ArticleForm {
  const cover = value.cover as UploadValue | null | undefined

  return {
    id: typeof value.id === 'number' ? value.id : undefined,
    title: String(value.title ?? ''),
    category: String(value.category ?? '默认分类'),
    coverUrl: cover?.url ?? '',
    summary: String(value.summary ?? ''),
    seoTitle: String(value.seoTitle ?? ''),
    seoDescription: String(value.seoDescription ?? ''),
    contentHtml: String(value.contentHtml ?? ''),
    i18nCopy: (value.i18nCopy ?? {}) as ArticleForm['i18nCopy'],
    sortOrder: Number(value.sortOrder ?? 0),
    status: value.status === 'published' ? 'published' : 'draft',
  }
}

function getErrorMessage(error: unknown, fallback: string) {
  if (Array.isArray(error)) {
    const first = error.find(item => typeof item === 'object' && item !== null && 'message' in item) as { message?: unknown } | undefined

    if (typeof first?.message === 'string' && first.message)
      return first.message
  }

  if (error instanceof Error && error.message)
    return error.message

  return fallback
}
</script>

<template>
  <section class="space-y-4">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl font-semibold text-slate-950">
          文章管理
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          内容运营示例，演示封面、SEO、富文本和多语言文案。
        </p>
      </div>
      <NButton data-test="article-create-button" type="primary" @click="openCreate">
        新增文章
      </NButton>
    </div>

    <NCard :bordered="false" content-class="space-y-4">
      <SearchForm :items="articleSearchSchema" @search="handleSearch" />
      <DataTable ref="tableRef" data-test="article-table" :columns="columns" :request="getArticlePage" :scroll-x="1100" />
    </NCard>

    <NDrawer v-model:show="drawerVisible" :width="760" :mask-closable="false" :close-on-esc="!saving">
      <NDrawerContent :title="drawerTitle" :closable="!saving">
        <div data-test="article-drawer">
          <SchemaForm ref="formRef" :value="formValue" :items="articleEditSchema" :label-width="96" />
        </div>
        <template #footer>
          <NSpace justify="end">
            <NButton :disabled="saving" @click="handleCancel">
              取消
            </NButton>
            <NButton data-test="article-save-button" type="primary" :loading="saving" @click="handleSave">
              保存
            </NButton>
          </NSpace>
        </template>
      </NDrawerContent>
    </NDrawer>
  </section>
</template>
