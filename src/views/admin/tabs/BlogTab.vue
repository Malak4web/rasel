<template>
  <section class="space-y-5 animate-fadeIn">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'إدارة المدونة وأدلة السفر', en: 'Blog & travel guides' }) }}</h2>
        <p class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'نشر المقالات السياحية المحسنة للـ SEO وأدلة المسافرين', en: 'Publish SEO-optimized travel articles and traveler guides' }) }}</p>
      </div>

      <button
        @click="openBlogDrawer()"
        class="btn-primary btn-sm shrink-0"
      >
        <AppIcon name="plus" :size="16" />
        <span>{{ langStore.t({ ar: 'كتابة مقال سياحي جديد', en: 'Write new article' }) }}</span>
      </button>
    </div>

    <div v-if="blogStore.error" role="alert" class="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center justify-between gap-3 text-sm font-bold text-red-700">
      <span>{{ blogStore.error }}</span>
      <button type="button" @click="blogStore.fetchPosts({ admin: true })" class="btn-secondary btn-sm shrink-0">{{ langStore.t({ ar: 'إعادة المحاولة', en: 'Retry' }) }}</button>
    </div>
    <div v-else-if="blogStore.loading && !blogStore.loaded" class="surface py-12 text-center text-sm text-slate-500">
      {{ langStore.t({ ar: 'جاري تحميل المقالات...', en: 'Loading articles...' }) }}
    </div>

    <div v-if="blogStore.posts.length" class="surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-start text-sm">
          <tbody>
            <tr
              v-for="post in blogStore.posts"
              :key="post.id"
              class="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50"
            >
              <td class="px-4 py-3">
                <div class="flex items-center gap-3 min-w-[280px]">
                  <img :src="post.coverImage" :alt="langStore.t(post.title)" class="h-11 w-16 shrink-0 rounded-lg object-cover bg-slate-100" />
                  <div class="min-w-0">
                    <div class="font-bold text-slate-900 line-clamp-1">{{ langStore.t(post.title) }}</div>
                    <div class="mt-0.5 text-[13px] text-slate-500 tabular">{{ post.date }} • {{ post.readTime }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span class="rounded-full px-2.5 py-0.5 text-xs font-bold bg-slate-100 text-slate-600">
                  {{ langStore.t(post.category) }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-end gap-1">
                  <router-link
                    :to="'/blog/' + post.slug"
                    target="_blank"
                    :aria-label="langStore.t({ ar: 'معاينة', en: 'Preview' })"
                    :title="langStore.t({ ar: 'معاينة', en: 'Preview' })"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    <AppIcon name="external" :size="16" />
                  </router-link>
                  <button
                    :aria-label="langStore.t({ ar: 'تعديل', en: 'Edit' })"
                    :title="langStore.t({ ar: 'تعديل', en: 'Edit' })"
                    @click="openBlogDrawer(post)"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    <AppIcon name="edit" :size="16" />
                  </button>
                  <button
                    :aria-label="langStore.t({ ar: 'حذف المقال', en: 'Delete article' })"
                    :title="langStore.t({ ar: 'حذف', en: 'Delete' })"
                    @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف المقال', en: 'Delete article' }), langStore.t({ ar: `هل أنت متأكد من حذف المقال (${langStore.t(post.title)})؟`, en: `Are you sure you want to delete the article (${langStore.t(post.title)})?` }), () => blogStore.deletePost(post.id))"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <AppIcon name="trash" :size="16" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "blog" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, blogStore, triggerDeleteConfirm, openBlogDrawer } = useAdmin()
</script>
