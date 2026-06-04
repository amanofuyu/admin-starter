import type { SchemaFormItem } from '@/shared/ui/schema-form/types'

export const categorySearchSchema: SchemaFormItem[] = [
  {
    type: 'input',
    path: 'name',
    label: '名称',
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
