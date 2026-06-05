<script setup lang="ts">
import type { SchemaFormValue } from '@/shared/ui/schema-form/types'
import type { DataTableExpose } from '@/shared/ui/data-table/types'

import type { Category, CategoryFilter, CategoryForm } from '@/features/category/model'

import { NButton, NCard, NModal, NSpace, useDialog, useMessage } from 'naive-ui'
import { computed, ref } from 'vue'

import { deleteCategory, getCategoryPage, saveCategory, updateCategoryStatus } from '@/features/category/api'
import { getNextCategoryStatus } from '@/features/category/actions'
import { createCategoryColumns } from '@/features/category/columns'
import { categoryEditSchema } from '@/features/category/edit.schema'
import { categorySearchSchema } from '@/features/category/search.schema'
import DataTable from '@/shared/ui/data-table/DataTable.vue'
import SchemaForm from '@/shared/ui/schema-form/SchemaForm.vue'
import SearchForm from '@/shared/ui/search-form/SearchForm.vue'

const message = useMessage()
const dialog = useDialog()
const tableRef = ref<DataTableExpose | null>(null)
const formRef = ref<InstanceType<typeof SchemaForm> | null>(null)
const modalVisible = ref(false)
const editingCategory = ref<Category | null>(null)
const formValue = ref<SchemaFormValue>(createDefaultForm())
const saving = ref(false)

const modalTitle = computed(() => editingCategory.value ? '编辑分类' : '新增分类')

const columns = createCategoryColumns({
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
  editingCategory.value = null
  formValue.value = createDefaultForm()
  modalVisible.value = true
}

function openEdit(row: Category) {
  editingCategory.value = row
  formValue.value = {
    id: row.id,
    name: row.name,
    sortOrder: row.sortOrder,
    status: row.status,
  }
  modalVisible.value = true
}

async function handleSearch(filter: SchemaFormValue) {
  await tableRef.value?.setFilter(filter as CategoryFilter)
}

async function handleSave() {
  if (saving.value)
    return

  saving.value = true

  try {
    const value = await formRef.value?.validate()

    if (!value)
      return

    await saveCategory(normalizeFormValue(value))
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

function handleCancel() {
  if (saving.value)
    return

  modalVisible.value = false
}

function confirmRemove(row: Category) {
  dialog.warning({
    title: '确认删除',
    content: `确定删除「${row.name}」吗？`,
    positiveText: '删除',
    negativeText: '取消',
    async onPositiveClick() {
      await deleteCategory({ id: row.id })
      message.success('删除成功')
      await tableRef.value?.reload()
    },
  })
}

async function handleToggleStatus(row: Category) {
  await updateCategoryStatus({
    id: row.id,
    status: getNextCategoryStatus(row),
  })
  message.success('状态已更新')
  await tableRef.value?.reload()
}

function normalizeFormValue(value: SchemaFormValue): CategoryForm {
  return {
    id: typeof value.id === 'number' ? value.id : undefined,
    name: String(value.name ?? ''),
    sortOrder: Number(value.sortOrder ?? 0),
    status: value.status === 'disabled' ? 'disabled' : 'enabled',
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
          分类管理
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          通用 CRUD 示例，演示搜索、分页、新增、编辑、删除和状态切换。
        </p>
      </div>
      <NButton data-test="category-create-button" type="primary" @click="openCreate">
        新增分类
      </NButton>
    </div>

    <NCard :bordered="false" content-class="space-y-4">
      <SearchForm :items="categorySearchSchema" @search="handleSearch" />
      <DataTable ref="tableRef" data-test="category-table" :columns="columns" :request="getCategoryPage" />
    </NCard>

    <NModal v-model:show="modalVisible" :mask-closable="false" :close-on-esc="!saving">
      <NCard
        data-test="category-modal"
        style="width: min(520px, calc(100vw - 32px));"
        :title="modalTitle"
        :bordered="false"
      >
        <SchemaForm ref="formRef" :value="formValue" :items="categoryEditSchema" />
        <template #footer>
          <NSpace justify="end">
            <NButton :disabled="saving" @click="handleCancel">
              取消
            </NButton>
            <NButton data-test="category-save-button" type="primary" :loading="saving" @click="handleSave">
              保存
            </NButton>
          </NSpace>
        </template>
      </NCard>
    </NModal>
  </section>
</template>
