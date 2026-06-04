import type { PaginationProps } from 'naive-ui'

import { reactive } from 'vue'

export function usePagination(defaults?: Partial<PaginationProps>) {
  const pagination = reactive<PaginationProps>({
    page: 1,
    pageSize: 10,
    itemCount: 0,
    pageSizes: [10, 20, 50, 100],
    showQuickJumper: true,
    showSizePicker: true,
    prefix: ({ itemCount }) => `共 ${itemCount ?? 0} 条`,
    ...defaults,
  })

  function setPagination(next: Partial<PaginationProps>) {
    Object.assign(pagination, next)
  }

  return {
    pagination,
    setPagination,
  }
}
