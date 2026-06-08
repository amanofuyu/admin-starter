import { describe, expect, it } from 'vitest'

import { getErrorMessage } from './error'

describe('getErrorMessage', () => {
  it('从校验错误数组中返回第一条消息', () => {
    expect(getErrorMessage([
      { path: 'name', message: '名称不能为空' },
      { path: 'sortOrder', message: '排序不能为空' },
    ], '保存失败')).toBe('名称不能为空')
  })

  it('从 Error 对象中返回消息', () => {
    expect(getErrorMessage(new Error('接口异常'), '保存失败')).toBe('接口异常')
  })

  it('无法识别错误时返回兜底文案', () => {
    expect(getErrorMessage({ code: 500 }, '保存失败')).toBe('保存失败')
  })
})
