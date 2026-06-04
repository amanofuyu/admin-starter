import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import SchemaForm from './SchemaForm.vue'

describe('SchemaForm', () => {
  it('支持设置字段、读取值、重置字段和必填校验', async () => {
    const wrapper = mount(SchemaForm, {
      props: {
        defaultValue: { name: '' },
        items: [
          { type: 'input', path: 'name', label: '名称', required: true },
        ],
      },
    })

    await expect(wrapper.vm.validate()).rejects.toBeTruthy()

    wrapper.vm.setField('name', '分类')
    expect(wrapper.vm.getFormValue()).toEqual({ name: '分类' })
    await expect(wrapper.vm.validate()).resolves.toEqual({ name: '分类' })

    wrapper.vm.resetFields()
    expect(wrapper.vm.getFormValue()).toEqual({ name: undefined })
  })
})
