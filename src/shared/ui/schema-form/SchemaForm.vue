<script setup lang="ts">
import {
  NCascader,
  NCheckbox,
  NCheckboxGroup,
  NDatePicker,
  NForm,
  NFormItemGi,
  NGrid,
  NInput,
  NInputNumber,
  NRadio,
  NRadioGroup,
  NSelect,
  NSpace,
} from 'naive-ui'
import { computed, reactive, watch } from 'vue'

import type { SchemaFormItem, SchemaFormValue } from './types'

import { cloneObject, getByPath, setByPath } from '@/shared/utils/object'

const props = withDefaults(defineProps<{
  value?: SchemaFormValue
  defaultValue?: SchemaFormValue
  items: SchemaFormItem[]
  cols?: number
  labelWidth?: number | string
  disabled?: boolean
  showFeedback?: boolean
}>(), {
  cols: 24,
  labelWidth: 96,
  disabled: false,
  showFeedback: true,
})

const emit = defineEmits<{
  'update:value': [value: SchemaFormValue]
}>()

const formValue = reactive<SchemaFormValue>(cloneObject(props.value ?? props.defaultValue))

watch(() => props.value, (value) => {
  Object.keys(formValue).forEach(key => delete formValue[key])
  Object.assign(formValue, cloneObject(value))
})

const gridCols = computed(() => props.cols)

function setField(path: string, value: unknown) {
  setByPath(formValue, path, value)
  emit('update:value', getFormValue())
}

function getFormValue() {
  return cloneObject(formValue)
}

function resetFields() {
  props.items.forEach(item => setByPath(formValue, item.path, undefined))
  emit('update:value', getFormValue())
}

async function validate() {
  const errors = props.items
    .filter(item => item.required && isEmptyValue(getByPath(formValue, item.path)))
    .map(item => ({
      path: item.path,
      message: `${item.label}不能为空`,
    }))

  if (errors.length > 0)
    throw errors

  return getFormValue()
}

function getFieldValue(path: string) {
  return getByPath(formValue, path)
}

function getStringValue(path: string) {
  const value = getFieldValue(path)

  return typeof value === 'string' ? value : undefined
}

function getNumberValue(path: string) {
  const value = getFieldValue(path)

  return typeof value === 'number' ? value : null
}

function getScalarValue(path: string) {
  const value = getFieldValue(path)

  return typeof value === 'string' || typeof value === 'number' ? value : null
}

function getSelectValue(path: string) {
  const value = getFieldValue(path)

  if (typeof value === 'string' || typeof value === 'number' || Array.isArray(value))
    return value as string | number | Array<string | number>

  return null
}

function getArrayValue(path: string) {
  const value = getFieldValue(path)

  return Array.isArray(value) ? value as Array<string | number> : []
}

function handleCustomUpdate(path: string, value: unknown) {
  setField(path, value)
}

function isEmptyValue(value: unknown) {
  return value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)
}

defineExpose({
  validate,
  getFormValue,
  resetFields,
  setField,
})
</script>

<template>
  <NForm :model="formValue" :label-width="labelWidth" :disabled="disabled">
    <NGrid :cols="gridCols" :x-gap="16" :y-gap="12">
      <NFormItemGi
        v-for="item in items"
        :key="item.path"
        :span="item.span ?? 24"
        :label="item.label"
        :path="item.path"
        :required="item.required"
        :show-feedback="showFeedback"
      >
        <NInput
          v-if="item.type === 'input' || item.type === 'password'"
          class="w-full"
          :type="item.type === 'password' ? 'password' : 'text'"
          :value="getStringValue(item.path)"
          :placeholder="item.placeholder ?? `请输入${item.label}`"
          :disabled="item.disabled"
          clearable
          show-password-on="click"
          @update:value="value => setField(item.path, value)"
        />

        <NInput
          v-else-if="item.type === 'textarea'"
          class="w-full"
          type="textarea"
          :value="getStringValue(item.path)"
          :placeholder="item.placeholder ?? `请输入${item.label}`"
          :disabled="item.disabled"
          clearable
          @update:value="value => setField(item.path, value)"
        />

        <NInputNumber
          v-else-if="item.type === 'number'"
          class="w-full"
          :value="getNumberValue(item.path)"
          :min="item.min"
          :max="item.max"
          :precision="item.precision"
          :placeholder="item.placeholder ?? `请输入${item.label}`"
          :disabled="item.disabled"
          clearable
          @update:value="value => setField(item.path, value)"
        />

        <NSelect
          v-else-if="item.type === 'select'"
          class="w-full"
          :value="getSelectValue(item.path)"
          :options="item.options"
          :multiple="item.multiple"
          :filterable="item.filterable ?? true"
          :placeholder="item.placeholder ?? `请选择${item.label}`"
          :disabled="item.disabled"
          clearable
          @update:value="value => setField(item.path, value)"
        />

        <NDatePicker
          v-else-if="item.type === 'date' || item.type === 'datetime'"
          class="w-full"
          :formatted-value="getStringValue(item.path)"
          :type="item.type"
          value-format="yyyy-MM-dd HH:mm:ss"
          :placeholder="item.placeholder ?? `请选择${item.label}`"
          :disabled="item.disabled"
          clearable
          @update:formatted-value="value => setField(item.path, value)"
        />

        <NRadioGroup
          v-else-if="item.type === 'radio'"
          :value="getScalarValue(item.path)"
          :disabled="item.disabled"
          @update:value="value => setField(item.path, value)"
        >
          <NSpace>
            <NRadio v-for="option in item.options" :key="String(option.value)" :value="option.value">
              {{ option.label }}
            </NRadio>
          </NSpace>
        </NRadioGroup>

        <NCheckboxGroup
          v-else-if="item.type === 'checkbox'"
          :value="getArrayValue(item.path)"
          :disabled="item.disabled"
          @update:value="value => setField(item.path, value)"
        >
          <NSpace>
            <NCheckbox v-for="option in item.options" :key="String(option.value)" :value="option.value">
              {{ option.label }}
            </NCheckbox>
          </NSpace>
        </NCheckboxGroup>

        <NCascader
          v-else-if="item.type === 'cascader'"
          class="w-full"
          :value="getSelectValue(item.path)"
          :options="item.options"
          :multiple="item.multiple"
          :placeholder="item.placeholder ?? `请选择${item.label}`"
          :disabled="item.disabled"
          clearable
          @update:value="value => setField(item.path, value)"
        />

        <component
          :is="item.component"
          v-else-if="item.type === 'custom'"
          v-bind="item.componentProps"
          :value="getFieldValue(item.path)"
          @update:value="handleCustomUpdate(item.path, $event)"
        />
      </NFormItemGi>
    </NGrid>
  </NForm>
</template>
