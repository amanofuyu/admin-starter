<script setup lang="ts">
import { NButton, NInput, NSpace, NText } from 'naive-ui'
import { computed, ref } from 'vue'

import type { UploadService, UploadValue } from './types'

const props = defineProps<{
  value?: UploadValue | null
  service: UploadService
  accept?: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:value': [value: UploadValue | null]
}>()

const uploading = ref(false)
const currentValue = computed(() => props.value ?? null)

async function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file)
    return

  uploading.value = true

  try {
    const result = await props.service.upload(file)
    emit('update:value', result)
  }
  finally {
    uploading.value = false
    input.value = ''
  }
}

function updateAlt(alt: string) {
  if (!currentValue.value)
    return

  emit('update:value', {
    ...currentValue.value,
    alt,
  })
}

function clearValue() {
  emit('update:value', null)
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center gap-3">
      <label class="inline-flex">
        <input
          data-test="upload-input"
          class="sr-only"
          type="file"
          :accept="accept ?? 'image/*'"
          :disabled="disabled || uploading"
          @change="handleFileChange"
        >
        <NButton :loading="uploading" :disabled="disabled || uploading" type="primary">
          选择文件
        </NButton>
      </label>

      <NButton v-if="currentValue" :disabled="disabled || uploading" @click="clearValue">
        清除
      </NButton>

      <NText v-if="currentValue?.name" depth="3">
        {{ currentValue.name }}
      </NText>
    </div>

    <div v-if="currentValue" class="space-y-2">
      <img
        v-if="currentValue.url"
        :src="currentValue.url"
        :alt="currentValue.alt ?? currentValue.name ?? '上传文件'"
        class="h-28 w-44 rounded border border-slate-200 object-cover"
      >
      <NSpace vertical>
        <NInput
          :value="currentValue.url"
          disabled
          placeholder="上传地址"
        />
        <NInput
          :value="currentValue.alt"
          :disabled="disabled"
          placeholder="请输入替代文本"
          @update:value="updateAlt"
        />
      </NSpace>
    </div>
  </div>
</template>
