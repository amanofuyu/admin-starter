import type { Page } from '@playwright/test'

import { expect, test } from '@playwright/test'

import { loginAsAdmin } from './helpers/auth'

test.describe('文章管理 e2e', () => {
  test('文章页加载并展示内容运营列表', async ({ page }) => {
    await loginAsAdmin(page, '/article')

    await expect(page.getByRole('heading', { name: '文章管理' })).toBeVisible()
    await expect(page.getByPlaceholder('请输入关键词')).toBeVisible()
    await expect(page.getByTestId('article-create-button')).toBeVisible()
    await expect(page.getByTestId('article-table')).toBeVisible()
    await expect(articleRow(page, '内容运营文章')).toBeVisible()
  })

  test('可以搜索和重置文章列表', async ({ page }) => {
    await loginAsAdmin(page, '/article')

    await page.getByPlaceholder('请输入关键词').fill('草稿')
    await page.getByTestId('search-button').click()

    await expect(articleRow(page, '草稿文章')).toBeVisible()
    await expect(articleRow(page, '内容运营文章')).toHaveCount(0)

    await page.getByTestId('reset-button').click()

    await expect(articleRow(page, '内容运营文章')).toBeVisible()
    await expect(articleRow(page, '草稿文章')).toBeVisible()
  })

  test('文章编辑抽屉展示校验错误且不产生页面错误', async ({ page }) => {
    const pageErrors: Error[] = []
    page.on('pageerror', error => pageErrors.push(error))

    await loginAsAdmin(page, '/article')
    await page.getByTestId('article-create-button').click()

    const drawer = page.getByTestId('article-drawer')
    await expect(drawer).toBeVisible()

    await drawer.getByPlaceholder('请输入标题').fill('')
    await page.getByTestId('article-save-button').click()

    await expect(page.getByText('标题不能为空')).toBeVisible()
    await expect(drawer).toBeVisible()
    await page.waitForTimeout(300)
    expect(pageErrors).toEqual([])
  })

  test('可以新增、编辑、发布下线和删除文章', async ({ page }) => {
    await loginAsAdmin(page, '/article')

    await page.getByTestId('article-create-button').click()
    await fillArticleDrawer(page, {
      title: 'E2E 文章',
      summary: 'E2E 摘要',
      sortOrder: '50',
      status: '草稿',
    })
    await page.getByTestId('article-save-button').click()

    await expect(articleRow(page, 'E2E 文章')).toBeVisible()

    await articleRow(page, 'E2E 文章').getByRole('button', { name: '编辑' }).click()
    await fillArticleDrawer(page, {
      title: 'E2E 文章已编辑',
      summary: 'E2E 摘要已编辑',
      sortOrder: '51',
      status: '已发布',
    })
    await page.getByTestId('article-save-button').click()

    const editedRow = articleRow(page, 'E2E 文章已编辑')
    await expect(editedRow).toBeVisible()
    await expect(editedRow.getByText('已发布')).toBeVisible()

    await editedRow.getByRole('button', { name: '下线' }).click()
    await expect(articleRow(page, 'E2E 文章已编辑').getByText('草稿')).toBeVisible()

    await articleRow(page, 'E2E 文章已编辑').getByRole('button', { name: '删除' }).click()
    await page.locator('.n-dialog').getByRole('button', { name: '删除' }).click()

    await expect(articleRow(page, 'E2E 文章已编辑')).toHaveCount(0)
  })

  test('可以从列表进入详情，并处理不存在的详情', async ({ page }) => {
    await loginAsAdmin(page, '/article')
    await articleRow(page, '内容运营文章').getByRole('button', { name: '详情' }).click()

    await expect(page).toHaveURL(/\/article\/1$/)
    await expect(page.getByRole('heading', { name: '内容运营文章' })).toBeVisible()
    await expect(page.getByText('SEO 标题', { exact: true })).toBeVisible()

    await page.goto('/article/9999')
    await expect(page.getByText('文章不存在或已被删除')).toBeVisible()
  })
})

function articleRow(page: Page, title: string) {
  return page.getByTestId('article-table').locator('tbody tr', { hasText: title })
}

async function fillArticleDrawer(
  page: Page,
  value: { title: string, summary: string, sortOrder: string, status: '草稿' | '已发布' },
) {
  const drawer = page.getByTestId('article-drawer')
  await drawer.getByPlaceholder('请输入标题').fill(value.title)
  await drawer.getByPlaceholder('请输入摘要').fill(value.summary)
  await drawer.getByPlaceholder('请输入排序').fill(value.sortOrder)
  await drawer.getByText(value.status, { exact: true }).click()
}
