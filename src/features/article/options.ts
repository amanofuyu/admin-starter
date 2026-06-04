import type { SelectOption } from 'naive-ui'

export const articleCategoryOptions: SelectOption[] = [
  { label: '默认分类', value: '默认分类' },
  { label: '系统分类', value: '系统分类' },
]

export const articleI18nLanguages = [
  { label: '中文', code: 'zh-CN' },
  { label: '英文', code: 'en-US' },
]

export const articleI18nColumns = [
  { label: '标题', key: 'title', required: true },
  { label: '摘要', key: 'summary' },
]
