import { createRouter, createWebHistory } from 'vue-router'

import { readAuthSession } from '@/shared/auth/session-storage'
import { resolveAuthGuardRedirect } from './guard'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/category',
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/pages/login/index.vue'),
      meta: {
        public: true,
        title: '登录',
      },
    },
    {
      path: '/category',
      name: 'category',
      component: () => import('@/pages/category/list.vue'),
      meta: {
        title: '分类管理',
      },
    },
    {
      path: '/article',
      name: 'article',
      component: () => import('@/pages/article/list.vue'),
      meta: {
        title: '文章管理',
      },
    },
    {
      path: '/article/:id',
      name: 'article-detail',
      component: () => import('@/pages/article/detail.vue'),
      meta: {
        title: '文章详情',
      },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/category',
    },
  ],
})

router.beforeEach((to) => {
  return resolveAuthGuardRedirect(to, Boolean(readAuthSession()))
})
