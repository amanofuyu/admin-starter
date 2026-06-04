<script setup lang="ts">
import { NButton, NSpace } from 'naive-ui'
import { ref } from 'vue'

import type { SchemaFormItem, SchemaFormValue } from '@/shared/ui/schema-form/types'

import SchemaForm from '@/shared/ui/schema-form/SchemaForm.vue'

const props = defineProps<{
  value?: SchemaFormValue
  defaultValue?: SchemaFormValue
  items: SchemaFormItem[]
}>()

const emit = defineEmits<{
  search: [filter: SchemaFormValue]
  reset: []
}>()

const formRef = ref<InstanceType<typeof SchemaForm> | null>(null)

const searchItems = props.items.map(item => ({
  ...item,
  required: false,
  span: item.span ?? 6,
}))

function handleSearch() {
  emit('search', formRef.value?.getFormValue() ?? {})
}

function handleReset() {
  formRef.value?.resetFields()
  emit('reset')
  emit('search', {})
}
</script>

<template>
  <div class="flex flex-wrap items-start gap-3">
    <SchemaForm
      ref="formRef"
      class="min-w-0 flex-1"
      :value="value"
      :default-value="defaultValue"
      :items="searchItems"
      :cols="24"
      :label-width="72"
      :show-feedback="false"
    />
    <NSpace class="shrink-0 pt-[26px]">
      <NButton data-test="search-button" type="primary" @click="handleSearch">
        搜索
      </NButton>
      <NButton data-test="reset-button" @click="handleReset">
        重置
      </NButton>
      <slot name="actions" />
    </NSpace>
  </div>
</template>
