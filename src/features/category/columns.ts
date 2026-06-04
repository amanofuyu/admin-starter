import type { DataTableColumns } from 'naive-ui'

import type { Category } from './model'

import { h } from 'vue'
import { NButton, NSpace, NTag } from 'naive-ui'

export interface CategoryColumnActions {
  edit(row: Category): void
  remove(row: Category): void
  toggleStatus(row: Category): void
}

export function createCategoryColumns(actions: CategoryColumnActions): DataTableColumns<Category> {
  return [
    {
      key: 'name',
      title: '名称',
      minWidth: 160,
    },
    {
      key: 'sortOrder',
      title: '排序',
      width: 100,
      sorter: true,
    },
    {
      key: 'status',
      title: '状态',
      width: 120,
      render(row) {
        return h(NTag, {
          type: row.status === 'enabled' ? 'success' : 'default',
          bordered: false,
        }, {
          default: () => row.status === 'enabled' ? '启用' : '禁用',
        })
      },
    },
    {
      key: 'updatedAt',
      title: '更新时间',
      width: 180,
      sorter: true,
    },
    {
      key: 'actions',
      title: '操作',
      width: 230,
      fixed: 'right',
      render(row) {
        return h(NSpace, { size: 8 }, {
          default: () => [
            h(NButton, { size: 'small', onClick: () => actions.edit(row) }, { default: () => '编辑' }),
            h(NButton, { size: 'small', onClick: () => actions.toggleStatus(row) }, {
              default: () => row.status === 'enabled' ? '禁用' : '启用',
            }),
            h(NButton, { size: 'small', type: 'error', onClick: () => actions.remove(row) }, { default: () => '删除' }),
          ],
        })
      },
    },
  ]
}
