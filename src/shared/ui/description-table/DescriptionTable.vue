<script setup lang="ts">
import type { VNodeChild } from 'vue'

export interface DescriptionTableItem {
  label: string
  value?: VNodeChild
  render?: () => VNodeChild
}

defineProps<{
  items: DescriptionTableItem[]
}>()
</script>

<template>
  <dl class="grid grid-cols-[120px_minmax(0,1fr)] overflow-hidden rounded border border-slate-200 bg-white text-sm">
    <template v-for="item in items" :key="item.label">
      <dt class="border-b border-slate-100 bg-slate-50 px-4 py-3 font-medium text-slate-600">
        {{ item.label }}
      </dt>
      <dd class="min-w-0 border-b border-slate-100 px-4 py-3 text-slate-950">
        <component :is="{ render: item.render }" v-if="item.render" />
        <template v-else>
          {{ item.value ?? '-' }}
        </template>
      </dd>
    </template>
  </dl>
</template>
