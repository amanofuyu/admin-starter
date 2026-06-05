export interface AuthUserDto {
  id: number
  username: string
  display_name: string
  email?: string
}

export interface LoginPayload {
  username: string
  password: string
}

export interface LoginResultDto {
  token: string
  user: AuthUserDto
}
