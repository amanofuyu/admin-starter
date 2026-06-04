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
