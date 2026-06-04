import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { describe, expect, it } from 'vitest'

import DescriptionTable from './DescriptionTable.vue'

describe('DescriptionTable', () => {
  it('渲染普通值和 render 值', () => {
    const wrapper = mount(DescriptionTable, {
      props: {
        items: [
          { label: '标题', value: '文章标题' },
          { label: '状态', render: () => h('strong', '已发布') },
        ],
      },
    })

    expect(wrapper.text()).toContain('标题')
    expect(wrapper.text()).toContain('文章标题')
    expect(wrapper.text()).toContain('状态')
    expect(wrapper.find('strong').text()).toBe('已发布')
  })
})
