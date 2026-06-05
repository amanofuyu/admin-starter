<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { NButton, NLayout, NLayoutContent, NLayoutHeader, NLayoutSider, NMenu, NSpace } from 'naive-ui'

import { brandingConfig } from '@/app/config/branding'
import { appMenuOptions } from '@/app/menu'
import AppProviders from '@/app/providers/AppProviders.vue'
import { useAuthStore } from '@/features/auth/store'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const selectedMenuKey = computed(() => route.path.startsWith('/article') ? 'article' : String(route.name ?? 'category'))
const isPublicLayout = computed(() => route.matched.some(record => record.meta.public === true))

async function handleLogout() {
  await authStore.logout()
  await router.replace('/login')
}
</script>

<template>
  <AppProviders>
    <RouterView v-if="isPublicLayout" />

    <NLayout v-else class="min-h-screen" has-sider>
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
          <NSpace align="center">
            <span class="text-sm text-slate-600">{{ authStore.user?.displayName ?? authStore.user?.username }}</span>
            <NButton size="small" data-test="logout-button" @click="handleLogout">
              退出
            </NButton>
          </NSpace>
        </NLayoutHeader>
        <NLayoutContent class="min-h-[calc(100vh-64px)] bg-slate-50 p-6">
          <RouterView />
        </NLayoutContent>
      </NLayout>
    </NLayout>
  </AppProviders>
</template>
