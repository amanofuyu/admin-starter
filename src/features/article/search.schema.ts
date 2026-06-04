import type { SchemaFormItem } from '@/shared/ui/schema-form/types'

import { articleCategoryOptions } from './options'

export const articleSearchSchema: SchemaFormItem[] = [
  {
    type: 'input',
    path: 'keyword',
    label: '关键词',
    placeholder: '请输入关键词',
  },
  {
    type: 'select',
    path: 'category',
    label: '分类',
    options: articleCategoryOptions,
  },
  {
    type: 'select',
    path: 'status',
    label: '状态',
    options: [
      { label: '草稿', value: 'draft' },
      { label: '已发布', value: 'published' },
    ],
  },
]
