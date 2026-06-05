import type { AuthUserDto, LoginResultDto } from './dto'
import type { AuthSession, AuthUser } from './model'

export function mapAuthUserDtoToModel(dto: AuthUserDto): AuthUser {
  return {
    id: dto.id,
    username: dto.username,
    displayName: dto.display_name,
    email: dto.email,
  }
}

export function mapLoginResultDtoToSession(dto: LoginResultDto): AuthSession {
  return {
    token: dto.token,
    user: mapAuthUserDtoToModel(dto.user),
  }
}
