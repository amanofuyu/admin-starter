import { expect, test } from '@playwright/test'

import { loginAsAdmin } from './helpers/auth'

test.describe('登录与路由守卫 e2e', () => {
  test('未登录访问受保护页面会跳转到登录页', async ({ page }) => {
    await page.goto('/category')

    await expect(page).toHaveURL(/\/login\?redirect=.*category$/)
    await expect(page.getByRole('heading', { name: 'Admin Starter' })).toBeVisible()
  })

  test('使用 admin/admin123 登录后进入原始目标页', async ({ page }) => {
    await loginAsAdmin(page, '/article')

    await expect(page).toHaveURL(/\/article$/)
    await expect(page.getByRole('heading', { name: '文章管理' })).toBeVisible()
  })

  test('错误密码会停留在登录页并显示错误提示', async ({ page }) => {
    await page.goto('/login')
    await page.getByPlaceholder('请输入账号').fill('admin')
    await page.getByPlaceholder('请输入密码').fill('wrong-password')
    await page.getByTestId('login-button').click()

    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByText('用户名或密码错误')).toBeVisible()
  })

  test('退出登录后再次访问后台会回到登录页', async ({ page }) => {
    await loginAsAdmin(page, '/category')

    await expect(page.getByRole('heading', { name: '分类管理' })).toBeVisible()

    await page.getByTestId('logout-button').click()
    await expect(page).toHaveURL(/\/login$/)

    await page.goto('/article')
    await expect(page).toHaveURL(/\/login\?redirect=.*article$/)
  })
})
