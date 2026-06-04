import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import DataTable from './DataTable.vue'

describe('DataTable', () => {
  it('请求 payload 包含分页、筛选和排序，并支持清空选中项', async () => {
    const request = vi.fn().mockResolvedValue({ list: [{ id: 1, name: '分类' }], total: 1 })
    const wrapper = mount(DataTable, {
      props: {
        rowKey: 'id',
        columns: [
          { key: 'name', title: '名称' },
          { key: 'sortOrder', title: '排序', sorter: true },
        ],
        request,
      },
    })

    await flushPromises()
    expect(request).toHaveBeenLastCalledWith({
      page: 1,
      limit: 10,
      filter: {},
      sorter: [],
    })

    await wrapper.vm.setFilter({ name: '分类' })
    expect(request).toHaveBeenLastCalledWith({
      page: 1,
      limit: 10,
      filter: { name: '分类' },
      sorter: [],
    })

    await wrapper.vm.setSorter([{ field: 'sortOrder', order: 'ascend' }])
    expect(request).toHaveBeenLastCalledWith({
      page: 1,
      limit: 10,
      filter: { name: '分类' },
      sorter: [{ field: 'sortOrder', order: 'ascend' }],
    })

    wrapper.vm.clearSelection()
    expect(wrapper.vm.getSelection()).toEqual([])
  })
})
