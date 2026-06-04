import { describe, expect, it } from 'vitest'

import { createMockTable } from './database'

interface DemoRow {
  id: number
  name: string
}

describe('mock database', () => {
  it('支持新增、编辑、删除和列表读取', () => {
    const table = createMockTable<DemoRow>([
      { id: 1, name: '默认分类' },
    ])

    const inserted = table.insert({ name: '新增分类' })
    expect(inserted).toEqual({ id: 2, name: '新增分类' })

    const updated = table.update(2, { name: '已编辑分类' })
    expect(updated).toEqual({ id: 2, name: '已编辑分类' })

    expect(table.list()).toEqual([
      { id: 1, name: '默认分类' },
      { id: 2, name: '已编辑分类' },
    ])

    expect(table.remove(1)).toBe(true)
    expect(table.find(1)).toBeUndefined()
    expect(table.list()).toEqual([{ id: 2, name: '已编辑分类' }])
  })
})
