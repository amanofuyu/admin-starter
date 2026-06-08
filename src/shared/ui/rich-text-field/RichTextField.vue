<script setup lang="ts">
import {
  Autoformat,
  BlockQuote,
  Bold,
  ClassicEditor,
  Essentials,
  GeneralHtmlSupport,
  Heading,
  Image,
  ImageCaption,
  ImageInsert,
  ImageResize,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  Italic,
  Link,
  List,
  Paragraph,
  PasteFromOffice,
  SourceEditing,
  Table,
  TableToolbar,
} from 'ckeditor5'
import { Ckeditor } from '@ckeditor/ckeditor5-vue'
import { computed, ref, watch } from 'vue'

import 'ckeditor5/ckeditor5.css'

const props = withDefaults(defineProps<{
  value?: string
  defaultValue?: string
  disabled?: boolean
}>(), {
  value: undefined,
  defaultValue: '',
  disabled: false,
})

const emit = defineEmits<{
  'update:value': [value: string]
}>()

const content = ref(props.value ?? props.defaultValue)

const editorConfig = computed(() => ({
  licenseKey: 'GPL',
  plugins: [
    Essentials,
    Paragraph,
    Heading,
    Bold,
    Italic,
    Link,
    List,
    BlockQuote,
    Autoformat,
    Image,
    ImageUpload,
    ImageInsert,
    ImageToolbar,
    ImageCaption,
    ImageStyle,
    ImageResize,
    Table,
    TableToolbar,
    SourceEditing,
    GeneralHtmlSupport,
    PasteFromOffice,
  ],
  toolbar: [
    'heading',
    '|',
    'bold',
    'italic',
    'link',
    'bulletedList',
    'numberedList',
    '|',
    'insertImage',
    'insertTable',
    'blockQuote',
    '|',
    'sourceEditing',
    'undo',
    'redo',
  ],
  htmlSupport: {
    allow: [
      {
        name: /^(p|h1|h2|h3|h4|h5|h6|strong|b|em|i|u|s|blockquote|ul|ol|li|a|br|table|thead|tbody|tfoot|tr|th|td|img|figure|figcaption|pre|code)$/,
        attributes: ['href', 'title', 'src', 'alt', 'colspan', 'rowspan'],
      },
    ],
  },
  image: {
    toolbar: ['imageTextAlternative', 'toggleImageCaption', 'imageStyle:inline', 'imageStyle:block', 'imageStyle:side'],
  },
  table: {
    contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells'],
  },
}))

watch(() => props.value, (value) => {
  if (value !== undefined && value !== content.value)
    content.value = value
})

function updateContent(value: unknown) {
  const nextValue = typeof value === 'string' ? value : ''

  content.value = nextValue
  emit('update:value', nextValue)
}

function getContent() {
  return content.value
}

function clearContent() {
  updateContent('')
}

function addContent(html: string) {
  updateContent(`${content.value}${html}`)
}

defineExpose({
  getContent,
  clearContent,
  addContent,
})
</script>

<template>
  <Ckeditor
    :model-value="content"
    :editor="ClassicEditor"
    :config="editorConfig"
    :disabled="disabled"
    @update:model-value="updateContent"
  />
</template>
