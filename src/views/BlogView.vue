<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
    <!-- Page Header Banner with High-Res Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-16 px-6 sm:px-12 text-center shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=2000&q=85"
          alt="Travel Blog & Guides"
          class="w-full h-full object-cover object-center"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
          📚 {{ langStore.t({ ar: 'مدونة رسيل وأدلة السفر السياحية', en: 'Travel Guides & Articles' }) }}
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
          {{ langStore.t({ ar: 'نصائح وأدلة سياحية لرحلة مثالية', en: 'Expert Advice for Seamless Journeys' }) }}
        </h1>
        <p class="text-sm sm:text-base text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ langStore.t({
            ar: 'مقالات وأدلة سفر حصرية كتبها خبراؤنا لتساعدك في التخطيط لعطلتك، واختيار أفضل الفنادق والأنشطة.',
            en: 'Curated travel advice and insider tips to help you choose the finest resorts and destinations.'
          }) }}
        </p>
      </div>
    </div>

    <!-- Blog Posts Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <article
        v-for="post in blogPostsData"
        :key="post.id"
        class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:border-amber-400 hover:shadow-xl transition-all flex flex-col justify-between"
      >
        <div class="h-64 overflow-hidden relative">
          <img :src="post.image" :alt="langStore.t(post.title)" class="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
          <div class="absolute top-4 right-4 rtl:right-4 rtl:left-auto">
            <span class="px-3.5 py-1 rounded-full bg-white/95 text-amber-800 text-xs font-bold shadow backdrop-blur-md">
              {{ langStore.t(post.category) }}
            </span>
          </div>
        </div>

        <div class="p-8 space-y-4 flex-1 flex flex-col justify-between">
          <div class="space-y-3">
            <div class="text-xs text-slate-500 flex items-center gap-3 font-semibold">
              <span>📅 {{ post.date }}</span>
              <span>•</span>
              <span>⏱️ {{ post.readTime }}</span>
            </div>

            <h2 class="text-xl font-bold text-slate-900 hover:text-amber-700 transition-colors">
              <router-link :to="'/blog/' + post.slug">
                {{ langStore.t(post.title) }}
              </router-link>
            </h2>

            <p class="text-xs text-slate-600 leading-relaxed font-medium">
              {{ langStore.t(post.summary) }}
            </p>
          </div>

          <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
            <router-link :to="'/blog/' + post.slug" class="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1">
              <span>{{ langStore.t({ ar: 'اقرأ الدليل كاملاً', en: 'Read Full Guide' }) }}</span>
              <span>→</span>
            </router-link>

            <span class="text-[10px] px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono font-bold">
              SEO Optimized
            </span>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useBlogStore } from '../stores/blogStore'

const langStore = useLanguageStore()
const blogStore = useBlogStore()

// Catalog data comes from the API
onMounted(() => {
  if (!blogStore.loaded) blogStore.fetchPosts()
})

const blogPostsData = computed(() => blogStore.posts)
</script>
