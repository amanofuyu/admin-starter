export interface MockEntity {
  id: number
}

export interface MockTable<T extends MockEntity> {
  list(): T[]
  find(id: number): T | undefined
  insert(row: Omit<T, 'id'> & Partial<Pick<T, 'id'>>): T
  update(id: number, patch: Partial<Omit<T, 'id'>>): T | undefined
  remove(id: number): boolean
  reset(): void
}

export function createMockTable<T extends MockEntity>(initialRows: T[]): MockTable<T> {
  let rows = cloneRows(initialRows)
  let nextId = getNextId(rows)

  return {
    list() {
      return cloneRows(rows)
    },
    find(id) {
      const row = rows.find(item => item.id === id)

      return row ? { ...row } : undefined
    },
    insert(row) {
      const newRow = {
        ...row,
        id: row.id ?? nextId++,
      } as T

      rows.push(newRow)

      return { ...newRow }
    },
    update(id, patch) {
      const index = rows.findIndex(item => item.id === id)

      if (index < 0)
        return undefined

      rows[index] = {
        ...rows[index],
        ...patch,
        id,
      }

      return { ...rows[index] }
    },
    remove(id) {
      const before = rows.length
      rows = rows.filter(item => item.id !== id)

      return rows.length !== before
    },
    reset() {
      rows = cloneRows(initialRows)
      nextId = getNextId(rows)
    },
  }
}

function cloneRows<T>(rows: T[]): T[] {
  return rows.map(row => ({ ...row }))
}

function getNextId(rows: MockEntity[]) {
  return rows.reduce((max, row) => Math.max(max, row.id), 0) + 1
}
