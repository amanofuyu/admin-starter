import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/category',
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
      path: '/:pathMatch(.*)*',
      redirect: '/category',
    },
  ],
})
