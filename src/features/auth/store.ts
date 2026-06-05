import type { AuthSession, AuthUser, LoginForm } from './model'

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import {
  clearAuthSession,
  readAuthSession,
  writeAuthSession,
} from '@/shared/auth/session-storage'
import { getAuthProfile, login as loginApi, logout as logoutApi } from './api'

export const useAuthStore = defineStore('auth', () => {
  const session = ref<AuthSession | null>(readAuthSession())

  const token = computed(() => session.value?.token ?? null)
  const user = computed(() => session.value?.user ?? null)
  const isAuthenticated = computed(() => Boolean(token.value))

  async function login(form: LoginForm) {
    const nextSession = await loginApi({
      username: form.username,
      password: form.password,
    })

    setSession(nextSession)

    return nextSession
  }

  async function refreshProfile(): Promise<AuthUser | null> {
    if (!session.value)
      return null

    const profile = await getAuthProfile()
    setSession({
      ...session.value,
      user: profile,
    })

    return profile
  }

  async function logout() {
    try {
      await logoutApi()
    }
    finally {
      clearSession()
    }
  }

  function setSession(nextSession: AuthSession) {
    session.value = nextSession
    writeAuthSession(nextSession)
  }

  function clearSession() {
    session.value = null
    clearAuthSession()
  }

  return {
    session,
    token,
    user,
    isAuthenticated,
    login,
    refreshProfile,
    logout,
    clearSession,
  }
})
