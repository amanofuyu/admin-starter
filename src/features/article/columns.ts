import type { DataTableColumns } from 'naive-ui'

import type { Article } from './model'

import { h } from 'vue'
import { NButton, NImage, NSpace, NTag } from 'naive-ui'

import { getArticleStatusText } from './actions'

export interface ArticleColumnActions {
  detail(row: Article): void
  edit(row: Article): void
  remove(row: Article): void
  toggleStatus(row: Article): void
}

export function createArticleColumns(actions: ArticleColumnActions): DataTableColumns<Article> {
  return [
    {
      key: 'coverUrl',
      title: '封面',
      width: 96,
      render(row) {
        return h(NImage, {
          src: row.coverUrl,
          alt: row.title,
          width: 64,
          height: 40,
          objectFit: 'cover',
          previewDisabled: true,
        })
      },
    },
    {
      key: 'title',
      title: '标题',
      minWidth: 180,
    },
    {
      key: 'category',
      title: '分类',
      width: 120,
    },
    {
      key: 'status',
      title: '状态',
      width: 110,
      render(row) {
        return h(NTag, {
          type: row.status === 'published' ? 'success' : 'default',
          bordered: false,
        }, {
          default: () => getArticleStatusText(row.status),
        })
      },
    },
    {
      key: 'sortOrder',
      title: '排序',
      width: 100,
      sorter: true,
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
      width: 280,
      fixed: 'right',
      render(row) {
        return h(NSpace, { size: 8 }, {
          default: () => [
            h(NButton, { size: 'small', onClick: () => actions.detail(row) }, { default: () => '详情' }),
            h(NButton, { size: 'small', onClick: () => actions.edit(row) }, { default: () => '编辑' }),
            h(NButton, { size: 'small', onClick: () => actions.toggleStatus(row) }, {
              default: () => row.status === 'published' ? '下线' : '发布',
            }),
            h(NButton, { size: 'small', type: 'error', onClick: () => actions.remove(row) }, { default: () => '删除' }),
          ],
        })
      },
    },
  ]
}
