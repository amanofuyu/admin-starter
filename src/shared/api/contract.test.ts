import { describe, expect, it } from 'vitest'

import { ApiBusinessError, ApiContractError, unwrapApiResult } from './contract'

describe('api contract', () => {
  it('业务成功时返回 data', () => {
    expect(unwrapApiResult({
      code: 0,
      message: 'ok',
      data: {
        id: 1,
      },
    })).toEqual({
      id: 1,
    })
  })

  it('业务失败时抛出业务错误并保留错误码', () => {
    expect(() => unwrapApiResult({
      code: 1001,
      message: '分类名称已存在',
      data: null,
    })).toThrow(ApiBusinessError)

    try {
      unwrapApiResult({
        code: 1001,
        message: '分类名称已存在',
        data: null,
      })
    }
    catch (error) {
      expect(error).toBeInstanceOf(ApiBusinessError)
      expect((error as ApiBusinessError).code).toBe(1001)
      expect((error as Error).message).toBe('分类名称已存在')
    }
  })

  it('响应结构不符合 ApiResult 时抛出契约错误', () => {
    expect(() => unwrapApiResult({
      code: 0,
      data: true,
    })).toThrow(ApiContractError)
  })
})
