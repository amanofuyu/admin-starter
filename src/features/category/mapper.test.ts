import { describe, expect, it } from 'vitest'

import { mapCategoryDtoToModel, mapCategoryModelToDto } from './mapper'

describe('category mapper', () => {
  it('转换字段命名和 0/1 状态', () => {
    expect(mapCategoryDtoToModel({
      id: 1,
      name: '默认分类',
      sort_order: 10,
      update_time: '2026-06-04 12:00:00',
      status: 1,
    })).toEqual({
      id: 1,
      name: '默认分类',
      sortOrder: 10,
      updatedAt: '2026-06-04 12:00:00',
      status: 'enabled',
    })

    expect(mapCategoryModelToDto({
      id: 2,
      name: '停用分类',
      sortOrder: 20,
      updatedAt: '2026-06-04 13:00:00',
      status: 'disabled',
    })).toEqual({
      id: 2,
      name: '停用分类',
      sort_order: 20,
      update_time: '2026-06-04 13:00:00',
      status: 0,
    })
  })
})
