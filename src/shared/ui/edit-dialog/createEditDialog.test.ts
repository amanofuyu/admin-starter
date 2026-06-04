import { describe, expect, it } from 'vitest'

import { createEditDialog } from './createEditDialog'

describe('createEditDialog', () => {
  it('提交中保持 loading 并阻止关闭，提交成功后 resolve', async () => {
    let resolveSubmit: (value: string) => void = () => {}
    const controller = createEditDialog({
      form: {
        validate: async () => ({ name: '分类' }),
      },
      onSubmit: () => new Promise<string>((resolve) => {
        resolveSubmit = resolve
      }),
    })

    const result = controller.submit()
    expect(controller.loading.value).toBe(true)
    expect(controller.canClose()).toBe(false)

    await Promise.resolve()
    resolveSubmit('ok')
    await expect(result).resolves.toBe('ok')
    expect(controller.loading.value).toBe(false)
    expect(controller.canClose()).toBe(true)
  })
})
