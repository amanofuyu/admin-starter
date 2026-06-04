<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { NLayout, NLayoutContent, NLayoutHeader, NLayoutSider, NMenu } from 'naive-ui'

import { brandingConfig } from '@/app/config/branding'
import { appMenuOptions } from '@/app/menu'
import AppProviders from '@/app/providers/AppProviders.vue'

const route = useRoute()
const selectedMenuKey = computed(() => route.path.startsWith('/article') ? 'article' : String(route.name ?? 'category'))
</script>

<template>
  <AppProviders>
    <NLayout class="min-h-screen" has-sider>
      <NLayoutSider
        bordered
        :width="220"
        collapse-mode="width"
        :collapsed-width="64"
      >
        <div class="flex h-16 items-center gap-3 border-b border-slate-100 px-4">
          <img
            v-if="brandingConfig.logoImageUrl"
            :src="brandingConfig.logoImageUrl"
            :alt="brandingConfig.appName"
            class="h-8 w-8 rounded"
          >
          <div
            v-else
            class="flex h-8 w-8 items-center justify-center rounded bg-blue-600 text-sm font-semibold text-white"
          >
            {{ brandingConfig.logoText }}
          </div>
          <strong class="truncate text-sm font-semibold text-slate-950">
            {{ brandingConfig.appName }}
          </strong>
        </div>
        <NMenu
          :value="selectedMenuKey"
          :options="appMenuOptions"
          class="py-3"
        />
      </NLayoutSider>

      <NLayout>
        <NLayoutHeader bordered class="flex h-16 items-center justify-between px-6">
          <div class="text-sm text-slate-500">
            通用 CRUD 后台基座
          </div>
        </NLayoutHeader>
        <NLayoutContent class="min-h-[calc(100vh-64px)] bg-slate-50 p-6">
          <RouterView />
        </NLayoutContent>
      </NLayout>
    </NLayout>
  </AppProviders>
</template>
