<script setup lang="ts">
import type { SchemaFormValue } from '@/shared/ui/schema-form/types'

import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NButton, NCard, NSpace, useMessage } from 'naive-ui'

import type { LoginForm } from '@/features/auth/model'

import { brandingConfig } from '@/app/config/branding'
import { loginSchema } from '@/features/auth/login.schema'
import { useAuthStore } from '@/features/auth/store'
import SchemaForm from '@/shared/ui/schema-form/SchemaForm.vue'

interface SchemaFormExpose {
  validate(): Promise<SchemaFormValue>
}

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const message = useMessage()
const formRef = ref<SchemaFormExpose>()
const submitting = ref(false)

const defaultValue: LoginForm = {
  username: 'admin',
  password: 'admin123',
}

const redirectPath = computed(() => {
  const redirect = route.query.redirect

  if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//'))
    return redirect

  return '/category'
})

async function handleLogin() {
  submitting.value = true

  try {
    const value = await formRef.value?.validate()
    const form = normalizeLoginForm(value ?? {})

    await authStore.login(form)
    await router.replace(redirectPath.value)
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '登录失败，请检查账号和密码')
  }
  finally {
    submitting.value = false
  }
}

function normalizeLoginForm(value: SchemaFormValue): LoginForm {
  return {
    username: typeof value.username === 'string' ? value.username : '',
    password: typeof value.password === 'string' ? value.password : '',
  }
}
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
    <NCard class="w-full max-w-[420px]" :bordered="false">
      <div class="mb-8 text-center">
        <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded bg-blue-600 text-base font-semibold text-white">
          {{ brandingConfig.logoText }}
        </div>
        <h1 class="text-xl font-semibold text-slate-950">
          {{ brandingConfig.appName }}
        </h1>
        <p class="mt-2 text-sm text-slate-500">
          使用账号 admin / admin123 登录
        </p>
      </div>

      <SchemaForm
        ref="formRef"
        data-test="login-form"
        :items="loginSchema"
        :default-value="defaultValue"
        :label-width="64"
      />

      <NSpace vertical class="mt-6">
        <NButton
          data-test="login-button"
          type="primary"
          size="large"
          block
          :loading="submitting"
          @click="handleLogin"
        >
          登录
        </NButton>
      </NSpace>
    </NCard>
  </main>
</template>
