<script setup lang="ts" generic="TRow extends object">
import type { DataTableRowKey, PaginationProps } from 'naive-ui'
import type { SortState } from 'naive-ui/es/data-table/src/interface'

import { NButton, NDataTable } from 'naive-ui'
import { computed, onMounted, ref } from 'vue'

import type { CrudTableColumns, CrudTableSorter, DataTableFilter, DataTableRequest } from './types'

import { usePagination } from '@/shared/composables/usePagination'

const props = withDefaults(defineProps<{
  columns: CrudTableColumns<TRow>
  request: DataTableRequest<TRow>
  rowKey?: string
  pagination?: Partial<PaginationProps>
  scrollX?: number
}>(), {
  rowKey: 'id',
  scrollX: undefined,
  pagination: undefined,
})

const data = ref<TRow[]>([])
const loading = ref(false)
const filter = ref<DataTableFilter>({})
const sorter = ref<CrudTableSorter[]>([])
const selectedRowKeys = ref<DataTableRowKey[]>([])
const { pagination, setPagination } = usePagination(props.pagination)

const computedScrollX = computed(() => {
  if (props.scrollX)
    return props.scrollX

  return props.columns.reduce((total, column) => total + Number(column.width ?? 120), 0)
})

async function reload() {
  loading.value = true

  try {
    const result = await props.request({
      page: Number(pagination.page ?? 1),
      limit: Number(pagination.pageSize ?? 10),
      filter: filter.value,
      sorter: sorter.value,
    })

    data.value = result.list
    setPagination({ itemCount: result.total })
  }
  finally {
    loading.value = false
  }
}

async function setFilter(nextFilter: DataTableFilter) {
  filter.value = { ...nextFilter }
  setPagination({ page: 1 })
  await reload()
}

function clearSelection() {
  selectedRowKeys.value = []
}

function getSelection() {
  return [...selectedRowKeys.value]
}

async function handleUpdatePage(page: number) {
  setPagination({ page })
  await reload()
}

async function handleUpdatePageSize(pageSize: number) {
  setPagination({ page: 1, pageSize })
  await reload()
}

async function handleUpdateSorter(nextSorter: SortState | SortState[] | null) {
  const states = Array.isArray(nextSorter) ? nextSorter : nextSorter ? [nextSorter] : []

  sorter.value = states
    .filter(item => item.order)
    .map(item => ({
      field: String(item.columnKey),
      order: item.order as 'ascend' | 'descend',
    }))

  await reload()
}

async function setSorter(nextSorter: CrudTableSorter[]) {
  sorter.value = [...nextSorter]
  await reload()
}

function getRowKey(row: TRow) {
  return (row as Record<string, unknown>)[props.rowKey] as DataTableRowKey
}

onMounted(() => {
  void reload()
})

defineExpose({
  reload,
  setFilter,
  setSorter,
  clearSelection,
  getSelection,
})
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <slot name="title" />
      <NButton quaternary size="small" @click="reload">
        刷新
      </NButton>
    </div>
    <NDataTable
      remote
      :columns="columns"
      :data="data"
      :loading="loading"
      :pagination="pagination"
      :row-key="getRowKey"
      :checked-row-keys="selectedRowKeys"
      :scroll-x="computedScrollX"
      @update:checked-row-keys="keys => selectedRowKeys = keys"
      @update:page="handleUpdatePage"
      @update:page-size="handleUpdatePageSize"
      @update:sorter="handleUpdateSorter"
    />
  </div>
</template>
