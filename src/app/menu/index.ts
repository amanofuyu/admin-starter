import type { MenuOption } from 'naive-ui'
import type { Component } from 'vue'

import { h } from 'vue'
import { RouterLink } from 'vue-router'

export interface AppMenuItem {
  key: string
  label: string
  path: string
  icon?: Component
}

export const appMenuItems: AppMenuItem[] = [
  {
    key: 'category',
    label: '分类管理',
    path: '/category',
  },
  {
    key: 'article',
    label: '文章管理',
    path: '/article',
  },
]

export const appMenuOptions: MenuOption[] = appMenuItems.map(item => ({
  key: item.key,
  label: () => h(RouterLink, { to: item.path }, { default: () => item.label }),
}))
