import type { SchemaFormItem } from '@/shared/ui/schema-form/types'

import { defineAsyncComponent } from 'vue'

import { articleCategoryOptions, articleI18nColumns, articleI18nLanguages } from './options'

const UploadField = defineAsyncComponent(() => import('@/shared/ui/upload-field/UploadField.vue'))
const RichTextField = defineAsyncComponent(() => import('@/shared/ui/rich-text-field/RichTextField.vue'))
const I18nCopyTable = defineAsyncComponent(() => import('@/shared/ui/i18n-copy-table/I18nCopyTable.vue'))

export const articleEditSchema: SchemaFormItem[] = [
  {
    type: 'input',
    path: 'title',
    label: '标题',
    required: true,
  },
  {
    type: 'select',
    path: 'category',
    label: '分类',
    required: true,
    options: articleCategoryOptions,
  },
  {
    type: 'custom',
    path: 'cover',
    label: '封面',
    component: UploadField,
    componentProps: {
      service: {
        async upload(file: File) {
          return {
            url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=960&q=80',
            alt: file.name,
            name: file.name,
          }
        },
      },
    },
  },
  {
    type: 'textarea',
    path: 'summary',
    label: '摘要',
    required: true,
  },
  {
    type: 'input',
    path: 'seoTitle',
    label: 'SEO 标题',
  },
  {
    type: 'textarea',
    path: 'seoDescription',
    label: 'SEO 描述',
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
      { label: '草稿', value: 'draft' },
      { label: '已发布', value: 'published' },
    ],
  },
  {
    type: 'custom',
    path: 'contentHtml',
    label: '正文',
    component: RichTextField,
  },
  {
    type: 'custom',
    path: 'i18nCopy',
    label: '多语言文案',
    component: I18nCopyTable,
    componentProps: {
      languages: articleI18nLanguages,
      columns: articleI18nColumns,
      requiredLanguages: ['zh-CN'],
    },
  },
]
