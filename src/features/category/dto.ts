export interface CategoryDto {
  id: number
  name: string
  sort_order: number
  update_time: string
  status: 0 | 1
}

export interface SaveCategoryDtoPayload {
  id?: number
  name: string
  sort_order: number
  status: 0 | 1
}

export interface DeleteCategoryPayload {
  id: number
}

export interface UpdateCategoryStatusPayload {
  id: number
  status: 0 | 1
}
