import type { Page } from '@playwright/test'

export async function loginAsAdmin(page: Page, redirect = '/category') {
  await page.goto(`/login?redirect=${encodeURIComponent(redirect)}`)
  await page.getByPlaceholder('请输入账号').fill('admin')
  await page.getByPlaceholder('请输入密码').fill('admin123')
  await page.getByTestId('login-button').click()
}
