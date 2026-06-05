export type { AuthSession, AuthUser } from '@/shared/auth/types'

export interface LoginForm extends Record<string, unknown> {
  username: string
  password: string
}
