import { describe, expect, it } from 'vitest'

import { formatDateTime } from './date'

describe('formatDateTime', () => {
  it('格式化 string、number 和 Date 输入', () => {
    expect(formatDateTime('2026-06-04 10:30:00')).toContain('2026')
    expect(formatDateTime(Date.UTC(2026, 5, 4, 10, 30, 0))).toContain('2026')
    expect(formatDateTime(new Date(2026, 5, 4, 10, 30, 0))).toContain('2026')
  })
})
