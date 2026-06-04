import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import SearchForm from './SearchForm.vue'

describe('SearchForm', () => {
  it('提交时 emit filter，重置时清空 filter', async () => {
    const wrapper = mount(SearchForm, {
      props: {
        defaultValue: { name: '' },
        items: [
          { type: 'input', path: 'name', label: '名称' },
        ],
      },
    })

    wrapper.findComponent({ name: 'SchemaForm' }).vm.setField('name', '分类')
    await wrapper.get('[data-test="search-button"]').trigger('click')
    expect(wrapper.emitted('search')?.[0]).toEqual([{ name: '分类' }])

    await wrapper.get('[data-test="reset-button"]').trigger('click')
    expect(wrapper.emitted('reset')?.[0]).toEqual([])
    expect(wrapper.emitted('search')?.[1]).toEqual([{}])
  })

  it('默认将筛选项行内展示并关闭 feedback', () => {
    const wrapper = mount(SearchForm, {
      props: {
        items: [
          { type: 'input', path: 'name', label: '名称' },
          { type: 'select', path: 'status', label: '状态', options: [] },
        ],
      },
    })

    const schemaForm = wrapper.findComponent({ name: 'SchemaForm' })

    expect(schemaForm.props('items')).toEqual([
      expect.objectContaining({ path: 'name', span: 6 }),
      expect.objectContaining({ path: 'status', span: 6 }),
    ])
    expect(schemaForm.props('showFeedback')).toBe(false)
  })
})
