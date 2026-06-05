import type { SchemaFormItem } from '@/shared/ui/schema-form/types'

export const loginSchema: SchemaFormItem[] = [
  {
    type: 'input',
    path: 'username',
    label: '账号',
    required: true,
    placeholder: '请输入账号',
  },
  {
    type: 'password',
    path: 'password',
    label: '密码',
    required: true,
    placeholder: '请输入密码',
  },
]
