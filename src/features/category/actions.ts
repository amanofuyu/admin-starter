import type { Category } from './model'

export function getNextCategoryStatus(row: Category): Category['status'] {
  return row.status === 'enabled' ? 'disabled' : 'enabled'
}
