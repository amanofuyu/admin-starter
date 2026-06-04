import type { SchemaFormItem } from '@/shared/ui/schema-form/types'

export const categoryEditSchema: SchemaFormItem[] = [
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
