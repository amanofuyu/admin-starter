import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import UploadField from './UploadField.vue'

describe('UploadField', () => {
  it('上传成功后 emit 上传结果', async () => {
    const upload = vi.fn(async (file: File) => ({
      url: `https://cdn.example.com/${file.name}`,
      alt: '封面图',
      name: file.name,
    }))

    const wrapper = mount(UploadField, {
      props: {
        service: { upload },
      },
    })

    const file = new File(['cover'], 'cover.png', { type: 'image/png' })
    const input = wrapper.get<HTMLInputElement>('[data-test="upload-input"]')

    Object.defineProperty(input.element, 'files', {
      value: [file],
      configurable: true,
    })
    await input.trigger('change')

    expect(upload).toHaveBeenCalledWith(file)
    expect(wrapper.emitted('update:value')?.[0]).toEqual([{
      url: 'https://cdn.example.com/cover.png',
      alt: '封面图',
      name: 'cover.png',
    }])
  })
})
