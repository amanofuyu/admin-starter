import { mount } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@ckeditor/ckeditor5-vue', () => ({
  Ckeditor: defineComponent({
    name: 'Ckeditor',
    props: {
      modelValue: {
        type: String,
        default: '',
      },
    },
    emits: ['update:modelValue'],
    setup(props, { emit }) {
      return () => h('textarea', {
        'data-test': 'ckeditor-stub',
        value: props.modelValue,
        onInput: (event: Event) => emit('update:modelValue', (event.target as HTMLTextAreaElement).value),
      })
    },
  }),
}))

vi.mock('ckeditor5', () => ({
  ClassicEditor: class ClassicEditor {},
  Essentials: class Essentials {},
  Paragraph: class Paragraph {},
  Bold: class Bold {},
  Italic: class Italic {},
  Link: class Link {},
  Image: class Image {},
  ImageUpload: class ImageUpload {},
  ImageInsert: class ImageInsert {},
  ImageToolbar: class ImageToolbar {},
  ImageCaption: class ImageCaption {},
  ImageStyle: class ImageStyle {},
  ImageResize: class ImageResize {},
  Table: class Table {},
  TableToolbar: class TableToolbar {},
  SourceEditing: class SourceEditing {},
  GeneralHtmlSupport: class GeneralHtmlSupport {},
  PasteFromOffice: class PasteFromOffice {},
  Heading: class Heading {},
  List: class List {},
  BlockQuote: class BlockQuote {},
  Autoformat: class Autoformat {},
}))

import RichTextField from './RichTextField.vue'

describe('RichTextField', () => {
  it('支持 v-model:value 和内容操作方法', async () => {
    const wrapper = mount(RichTextField, {
      props: {
        value: '<p>初始</p>',
      },
    })

    expect(wrapper.vm.getContent()).toBe('<p>初始</p>')

    await wrapper.get('[data-test="ckeditor-stub"]').setValue('<p>更新</p>')
    expect(wrapper.emitted('update:value')?.[0]).toEqual(['<p>更新</p>'])

    wrapper.vm.clearContent()
    expect(wrapper.emitted('update:value')?.at(-1)).toEqual([''])

    wrapper.vm.addContent('<p>追加</p>')
    expect(wrapper.vm.getContent()).toBe('<p>追加</p>')
  })
})
