export type CategoryStatus = 'enabled' | 'disabled'

export interface Category {
  id: number
  name: string
  sortOrder: number
  updatedAt: string
  status: CategoryStatus
}

export interface CategoryFilter extends Record<string, unknown> {
  name?: string
  status?: CategoryStatus
}

export interface CategoryForm {
  id?: number
  name: string
  sortOrder: number
  status: CategoryStatus
}
