import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import I18nCopyTable from './I18nCopyTable.vue'

const languages = [
  { label: '中文', code: 'zh-CN' },
  { label: '英文', code: 'en-US' },
]

const columns = [
  { label: '标题', key: 'title', required: true },
  { label: '摘要', key: 'summary' },
]

describe('I18nCopyTable', () => {
  it('必填语言为空时 validate reject', async () => {
    const wrapper = mount(I18nCopyTable, {
      props: {
        languages,
        columns,
        requiredLanguages: ['zh-CN'],
      },
    })

    await expect(wrapper.vm.validate()).rejects.toEqual([
      { language: 'zh-CN', column: 'title', message: '中文的标题不能为空' },
    ])
  })

  it('getData 返回按语言分组的数据', async () => {
    const wrapper = mount(I18nCopyTable, {
      props: {
        languages,
        columns,
        value: {
          'zh-CN': { title: '标题', summary: '摘要' },
          'en-US': { title: 'Title', summary: 'Summary' },
        },
      },
    })

    expect(wrapper.vm.getData()).toEqual({
      'zh-CN': { title: '标题', summary: '摘要' },
      'en-US': { title: 'Title', summary: 'Summary' },
    })
  })
})
