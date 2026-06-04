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
})
