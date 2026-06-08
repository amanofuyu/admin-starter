<script setup lang="ts">
import type { DescriptionTableItem } from '@/shared/ui/description-table/DescriptionTable.vue'

import { computed, h, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { NButton, NCard, NSpin, NTag } from 'naive-ui'

import type { Article } from '@/features/article/model'

import { getArticleDetail } from '@/features/article/api'
import { getArticleStatusText } from '@/features/article/actions'
import { sanitizeRichTextHtml } from '@/shared/utils/rich-text'
import DescriptionTable from '@/shared/ui/description-table/DescriptionTable.vue'

const route = useRoute()
const loading = ref(false)
const error = ref('')
const article = ref<Article | null>(null)
const sanitizedContentHtml = computed(() => article.value ? sanitizeRichTextHtml(article.value.contentHtml) : '')

const descriptionItems = computed<DescriptionTableItem[]>(() => {
  if (!article.value)
    return []

  return [
    { label: '分类', value: article.value.category },
    {
      label: '状态',
      render: () => h(NTag, {
        type: article.value?.status === 'published' ? 'success' : 'default',
        bordered: false,
      }, {
        default: () => article.value ? getArticleStatusText(article.value.status) : '-',
      }),
    },
    { label: 'SEO 标题', value: article.value.seoTitle },
    { label: 'SEO 描述', value: article.value.seoDescription },
    { label: '更新时间', value: article.value.updatedAt },
  ]
})

onMounted(() => {
  void loadDetail()
})

async function loadDetail() {
  loading.value = true
  error.value = ''

  try {
    article.value = await getArticleDetail({
      id: Number(route.params.id),
    })
  }
  catch {
    article.value = null
    error.value = '文章不存在或已被删除'
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="space-y-4">
    <RouterLink to="/article">
      <NButton>返回列表</NButton>
    </RouterLink>

    <NSpin :show="loading">
      <NCard v-if="error" :bordered="false">
        <p class="text-sm text-red-600">
          {{ error }}
        </p>
      </NCard>

      <div v-else-if="article" class="space-y-4">
        <div>
          <h1 class="text-xl font-semibold text-slate-950">
            {{ article.title }}
          </h1>
          <p class="mt-1 text-sm text-slate-500">
            {{ article.summary }}
          </p>
        </div>

        <img :src="article.coverUrl" :alt="article.title" class="h-64 w-full rounded object-cover">

        <DescriptionTable :items="descriptionItems" />

        <NCard title="正文" :bordered="false">
          <article class="prose max-w-none" v-html="sanitizedContentHtml" />
        </NCard>

        <NCard title="多语言文案" :bordered="false">
          <div class="space-y-3">
            <div v-for="(copy, language) in article.i18nCopy" :key="language" class="rounded border border-slate-200 p-3">
              <strong>{{ language }}</strong>
              <p class="mt-2 text-sm text-slate-950">
                {{ copy.title }}
              </p>
              <p class="text-sm text-slate-500">
                {{ copy.summary }}
              </p>
            </div>
          </div>
        </NCard>
      </div>
    </NSpin>
  </section>
</template>
