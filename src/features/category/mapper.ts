import type { CategoryDto, SaveCategoryDtoPayload } from './dto'
import type { Category, CategoryForm, CategoryStatus } from './model'

export function mapCategoryDtoToModel(dto: CategoryDto): Category {
  return {
    id: dto.id,
    name: dto.name,
    sortOrder: dto.sort_order,
    updatedAt: dto.update_time,
    status: mapDtoStatusToModel(dto.status),
  }
}

export function mapCategoryModelToDto(model: Category): CategoryDto {
  return {
    id: model.id,
    name: model.name,
    sort_order: model.sortOrder,
    update_time: model.updatedAt,
    status: mapModelStatusToDto(model.status),
  }
}

export function mapCategoryFormToSavePayload(form: CategoryForm): SaveCategoryDtoPayload {
  return {
    id: form.id,
    name: form.name,
    sort_order: form.sortOrder,
    status: mapModelStatusToDto(form.status),
  }
}

export function mapDtoStatusToModel(status: 0 | 1): CategoryStatus {
  return status === 1 ? 'enabled' : 'disabled'
}

export function mapModelStatusToDto(status: CategoryStatus): 0 | 1 {
  return status === 'enabled' ? 1 : 0
}
