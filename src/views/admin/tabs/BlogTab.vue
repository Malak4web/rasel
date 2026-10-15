<template>
  <section class="space-y-6 animate-fadeIn">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <div>
        <h2 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'إدارة المدونة وأدلة السفر', en: 'Blog & travel guides' }) }}</h2>
        <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'نشر المقالات السياحية المحسنة للـ SEO وأدلة المسافرين', en: 'Publish SEO-optimized travel articles and traveler guides' }) }}</p>
      </div>

      <button
        @click="openBlogDrawer()"
        class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
      >
        <span>{{ langStore.t({ ar: '➕ كتابة مقال سياحي جديد', en: '➕ Write new article' }) }}</span>
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="post in blogStore.posts"
        :key="post.id"
        class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
      >
        <div>
          <div class="h-40 relative">
            <img :src="post.coverImage" :alt="langStore.t(post.title)" class="w-full h-full object-cover" />
            <span class="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-slate-950 text-amber-300 text-[10px] font-bold">
              {{ langStore.t(post.category) }}
            </span>
          </div>

          <div class="p-5 space-y-2">
            <div class="text-[10px] text-slate-400 font-mono">{{ post.date }} • {{ post.readTime }}</div>
            <h3 class="font-bold text-slate-900 text-sm line-clamp-2">{{ langStore.t(post.title) }}</h3>
          </div>
        </div>

        <div class="p-5 pt-0 border-t border-slate-100 flex items-center justify-between mt-3">
          <router-link
            :to="'/blog/' + post.slug"
            target="_blank"
            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
          >
            {{ langStore.t({ ar: 'معاينة ↗', en: 'Preview ↗' }) }}
          </router-link>

          <div class="flex items-center gap-1.5">
            <button
              @click="openBlogDrawer(post)"
              class="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200"
            >
              {{ langStore.t({ ar: 'تعديل ✏️', en: 'Edit ✏️' }) }}
            </button>
            <button
              @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف المقال', en: 'Delete article' }), langStore.t({ ar: `هل أنت متأكد من حذف المقال (${langStore.t(post.title)})؟`, en: `Are you sure you want to delete the article (${langStore.t(post.title)})?` }), () => blogStore.deletePost(post.id))"
              class="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200"
            >
              {{ langStore.t({ ar: 'حذف', en: 'Delete' }) }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "blog" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, blogStore, triggerDeleteConfirm, openBlogDrawer } = useAdmin()
</script>
