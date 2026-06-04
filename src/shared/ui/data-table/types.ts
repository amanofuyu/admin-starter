import type { DataTableColumns } from 'naive-ui'

import type { PageParams, PageResult, PageSorter } from '@/shared/api/contract'

export type DataTableFilter = Record<string, unknown>

export type DataTableRequest<T> = (params: PageParams<DataTableFilter>) => Promise<PageResult<T>>

export type CrudTableColumns<T> = DataTableColumns<T>

export type CrudTableSorter = PageSorter

export interface DataTableExpose {
  reload(): Promise<void>
  setFilter(filter: DataTableFilter): Promise<void>
  setSorter(sorter: CrudTableSorter[]): Promise<void>
  clearSelection(): void
  getSelection(): unknown[]
}
