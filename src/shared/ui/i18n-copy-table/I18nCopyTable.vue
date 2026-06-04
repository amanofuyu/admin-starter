<script setup lang="ts">
import { NButton, NInput, NTable, NTag } from 'naive-ui'
import { reactive, watch } from 'vue'

export interface I18nLanguage {
  code: string
  label: string
}

export interface I18nCopyColumn {
  key: string
  label: string
  required?: boolean
}

export type I18nCopyValue = Record<string, Record<string, string>>

export interface I18nCopyError {
  language: string
  column: string
  message: string
}

const props = withDefaults(defineProps<{
  value?: I18nCopyValue
  languages: I18nLanguage[]
  columns: I18nCopyColumn[]
  requiredLanguages?: string[]
  translate?: (source: string, targetLanguage: string) => Promise<string> | string
  disabled?: boolean
}>(), {
  value: () => ({}),
  requiredLanguages: () => [],
  disabled: false,
})

const emit = defineEmits<{
  'update:value': [value: I18nCopyValue]
}>()

const copyValue = reactive<I18nCopyValue>({})

watch(() => props.value, (value) => {
  Object.keys(copyValue).forEach(key => delete copyValue[key])
  props.languages.forEach((language) => {
    copyValue[language.code] = {
      ...value?.[language.code],
    }
  })
}, { immediate: true, deep: true })

function setCell(languageCode: string, columnKey: string, value: string) {
  copyValue[languageCode] = {
    ...copyValue[languageCode],
    [columnKey]: value,
  }

  emit('update:value', getData())
}

async function translateRow(languageCode: string) {
  const sourceLanguage = props.languages[0]?.code

  if (!sourceLanguage || sourceLanguage === languageCode)
    return

  for (const column of props.columns) {
    const source = copyValue[sourceLanguage]?.[column.key] ?? ''
    setCell(languageCode, column.key, await (props.translate ?? defaultTranslate)(source, languageCode))
  }
}

function validate(): Promise<I18nCopyValue> {
  const errors = props.requiredLanguages.flatMap((languageCode) => {
    const language = props.languages.find(item => item.code === languageCode)

    return props.columns
      .filter(column => column.required)
      .filter(column => !copyValue[languageCode]?.[column.key])
      .map(column => ({
        language: languageCode,
        column: column.key,
        message: `${language?.label ?? languageCode}的${column.label}不能为空`,
      }))
  })

  if (errors.length > 0)
    return Promise.reject(errors)

  return Promise.resolve(getData())
}

function getData(): I18nCopyValue {
  return props.languages.reduce<I18nCopyValue>((result, language) => {
    result[language.code] = props.columns.reduce<Record<string, string>>((row, column) => {
      row[column.key] = copyValue[language.code]?.[column.key] ?? ''
      return row
    }, {})

    return result
  }, {})
}

function defaultTranslate(source: string, targetLanguage: string) {
  return source ? `${source} ${targetLanguage}` : ''
}

defineExpose({
  validate,
  getData,
})
</script>

<template>
  <NTable :bordered="false" :single-line="false">
    <thead>
      <tr>
        <th class="w-28">
          语言
        </th>
        <th v-for="column in columns" :key="column.key">
          {{ column.label }}
          <NTag v-if="column.required" size="small" type="error" :bordered="false">
            必填
          </NTag>
        </th>
        <th class="w-24">
          操作
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="language in languages" :key="language.code">
        <td>{{ language.label }}</td>
        <td v-for="column in columns" :key="column.key">
          <NInput
            :data-test="`i18n-${language.code}-${column.key}`"
            :value="copyValue[language.code]?.[column.key]"
            :disabled="disabled"
            type="textarea"
            autosize
            @update:value="value => setCell(language.code, column.key, value)"
          />
        </td>
        <td>
          <NButton
            size="small"
            :disabled="disabled || language.code === languages[0]?.code"
            @click="translateRow(language.code)"
          >
            翻译
          </NButton>
        </td>
      </tr>
    </tbody>
  </NTable>
</template>
