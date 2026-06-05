import type { AuthSession } from './types'

export const AUTH_SESSION_STORAGE_KEY = 'admin-starter.auth-session'

export function readAuthSession(): AuthSession | null {
  const rawValue = localStorage.getItem(AUTH_SESSION_STORAGE_KEY)

  if (!rawValue)
    return null

  try {
    const value = JSON.parse(rawValue) as Partial<AuthSession>

    if (!isValidSession(value)) {
      clearAuthSession()

      return null
    }

    return value
  }
  catch {
    clearAuthSession()

    return null
  }
}

export function writeAuthSession(session: AuthSession) {
  localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session))
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_SESSION_STORAGE_KEY)
}

export function getStoredToken() {
  return readAuthSession()?.token ?? null
}

function isValidSession(value: Partial<AuthSession>): value is AuthSession {
  return typeof value.token === 'string'
    && value.token.length > 0
    && typeof value.user?.id === 'number'
    && typeof value.user.username === 'string'
    && typeof value.user.displayName === 'string'
}
