import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'

import { loginAsAdmin } from './helpers/auth'

test.describe('分类管理 e2e', () => {
  test('根路径重定向到分类管理页', async ({ page }) => {
    await loginAsAdmin(page, '/')

    await expect(page).toHaveURL(/\/category$/)
    await expect(page.getByRole('heading', { name: '分类管理' })).toBeVisible()
  })

  test('分类页加载并展示主要操作区', async ({ page }) => {
    await loginAsAdmin(page, '/category')

    await expect(page.getByRole('heading', { name: '分类管理' })).toBeVisible()
    await expect(page.getByPlaceholder('请输入名称')).toBeVisible()
    await expect(page.getByTestId('category-create-button')).toBeVisible()
    await expect(page.getByTestId('category-table')).toBeVisible()
    await expect(categoryRow(page, '默认分类')).toBeVisible()
  })

  test('可以搜索和重置分类列表', async ({ page }) => {
    await loginAsAdmin(page, '/category')

    await page.getByPlaceholder('请输入名称').fill('默认')
    await page.getByTestId('search-button').click()

    await expect(categoryRow(page, '默认分类')).toBeVisible()
    await expect(categoryRow(page, '系统分类')).toHaveCount(0)

    await page.getByTestId('reset-button').click()

    await expect(categoryRow(page, '默认分类')).toBeVisible()
    await expect(categoryRow(page, '系统分类')).toBeVisible()
  })

  test('分类编辑弹窗限制宽度并展示校验错误', async ({ page }) => {
    const pageErrors: Error[] = []
    page.on('pageerror', error => pageErrors.push(error))

    await loginAsAdmin(page, '/category')
    await categoryRow(page, '默认分类').getByRole('button', { name: '编辑' }).click()

    const modal = page.getByTestId('category-modal')
    await expect(modal).toBeVisible()
    await waitForModalTransition()

    const modalBox = await modal.boundingBox()
    expect(modalBox?.width).toBeLessThanOrEqual(552)
    expect(modalBox?.width).toBeGreaterThan(480)

    await modal.getByPlaceholder('请输入名称').fill('')
    await page.getByTestId('category-save-button').click()

    await expect(page.getByText('名称不能为空')).toBeVisible()
    await expect(modal).toBeVisible()
    await page.waitForTimeout(300)
    expect(pageErrors).toEqual([])
  })

  test('分类新增弹窗在移动端保留安全边距', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await loginAsAdmin(page, '/category')
    await page.getByTestId('category-create-button').click()

    const modal = page.getByTestId('category-modal')
    await expect(modal).toBeVisible()
    await waitForModalTransition()

    const modalBox = await modal.boundingBox()
    expect(modalBox?.width).toBeLessThanOrEqual(358)
    expect(modalBox?.x).toBeGreaterThanOrEqual(16)
  })

  test('可以新增、编辑、切换状态和删除分类', async ({ page }) => {
    await loginAsAdmin(page, '/category')

    await page.getByTestId('category-create-button').click()
    await fillCategoryForm(page, {
      name: 'E2E 分类',
      sortOrder: '40',
      status: '启用',
    })
    await page.getByTestId('category-save-button').click()

    await expect(categoryRow(page, 'E2E 分类')).toBeVisible()

    await categoryRow(page, 'E2E 分类').getByRole('button', { name: '编辑' }).click()
    await fillCategoryForm(page, {
      name: 'E2E 分类已编辑',
      sortOrder: '41',
      status: '禁用',
    })
    await page.getByTestId('category-save-button').click()

    const editedRow = categoryRow(page, 'E2E 分类已编辑')
    await expect(editedRow).toBeVisible()
    await expect(editedRow.getByText('禁用')).toBeVisible()

    await editedRow.getByRole('button', { name: '启用' }).click()
    await expect(categoryRow(page, 'E2E 分类已编辑').getByText('启用')).toBeVisible()

    await categoryRow(page, 'E2E 分类已编辑').getByRole('button', { name: '删除' }).click()
    await page.locator('.n-dialog').getByRole('button', { name: '删除' }).click()

    await expect(categoryRow(page, 'E2E 分类已编辑')).toHaveCount(0)
  })
})

function categoryRow(page: Page, name: string) {
  return page.getByTestId('category-table').locator('tbody tr', { hasText: name })
}

async function fillCategoryForm(
  page: Page,
  value: { name: string, sortOrder: string, status: '启用' | '禁用' },
) {
  const modal = page.getByTestId('category-modal')
  await modal.getByPlaceholder('请输入名称').fill(value.name)
  await modal.getByPlaceholder('请输入排序').fill(value.sortOrder)
  await modal.getByText(value.status, { exact: true }).click()
}

async function waitForModalTransition() {
  await new Promise(resolve => setTimeout(resolve, 450))
}
