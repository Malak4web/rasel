<template>
  <div v-if="post" class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
    <!-- Page Header Banner with High-Res Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-14 px-6 sm:px-12 shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          :src="post.image"
          :alt="langStore.t(post.title)"
          class="w-full h-full object-cover object-center scale-105"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-3xl mx-auto text-center space-y-5">
        <!-- Breadcrumb -->
        <div class="flex items-center justify-center gap-2 text-xs text-slate-300 font-medium pb-2 border-b border-white/10">
          <router-link to="/" class="hover:text-amber-400 transition-colors">{{ langStore.t({ ar: 'الرئيسية', en: 'Home' }) }}</router-link>
          <span>/</span>
          <router-link to="/blog" class="hover:text-amber-400 transition-colors">{{ langStore.t({ ar: 'المدونة', en: 'Blog' }) }}</router-link>
          <span>/</span>
          <span class="text-amber-400 font-bold">{{ langStore.t(post.title) }}</span>
        </div>

        <div class="flex items-center justify-center gap-3 text-xs">
          <span class="px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 font-black shadow-md">
            {{ langStore.t(post.category) }}
          </span>
          <span class="text-white font-bold bg-white/15 backdrop-blur-md border border-white/20 px-3.5 py-1 rounded-full shadow-sm">📅 {{ post.date }}</span>
          <span class="text-white font-bold bg-white/15 backdrop-blur-md border border-white/20 px-3.5 py-1 rounded-full shadow-sm">⏱️ {{ post.readTime }}</span>
        </div>

        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-md">
          {{ langStore.t(post.title) }}
        </h1>
        <p class="text-xs sm:text-sm text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ langStore.t(post.summary) }}
        </p>
      </div>
    </div>

    <!-- Featured Image -->
    <div class="h-96 rounded-3xl overflow-hidden border border-slate-200 shadow-md">
      <img :src="post.image" :alt="langStore.t(post.title)" class="w-full h-full object-cover" />
    </div>

    <!-- Article Body -->
    <div class="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm max-w-none text-slate-700 text-sm sm:text-base leading-relaxed space-y-4 font-medium" v-html="safeContent">
    </div>

    <!-- In-Article Booking CTA -->
    <div class="rounded-3xl bg-gradient-to-r from-amber-50 via-white to-amber-100/60 border border-amber-300 p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
      <div class="space-y-2 text-center sm:text-right rtl:sm:text-right ltr:sm:text-left">
        <h3 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'هل تخطط لزيارة هذه الوجهة قريباً؟', en: 'Planning to visit this destination soon?' }) }}</h3>
        <p class="text-xs text-slate-600 font-medium">{{ langStore.t({ ar: 'احصل على جدول رحلة مخصص وعروض حصرية من مستشاري رسيل للسياحة.', en: 'Get a custom itinerary and exclusive rates from Raseel travel specialists.' }) }}</p>
      </div>
      <button @click="bookingStore.openBookingModal()" class="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs whitespace-nowrap shadow-md">
        {{ langStore.t({ ar: 'طلب استشارة سياحية مجانية', en: 'Free Travel Consultation' }) }}
      </button>
    </div>
  </div>

  <div v-else-if="postLoading" class="text-center py-24 text-xs text-slate-500" role="status">{{ langStore.t({ ar: 'جاري تحميل المقال…', en: 'Loading article…' }) }}</div>
  <div v-else class="text-center py-24 space-y-4">
    <div class="text-4xl">📄</div>
    <h2 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'المقال غير متوفر', en: 'Article Not Found' }) }}</h2>
    <router-link to="/blog" class="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs">
      {{ langStore.t({ ar: 'العودة للمدونة', en: 'Back to Blog' }) }}
    </router-link>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLanguageStore } from '../stores/languageStore'
import { useBookingStore } from '../stores/bookingStore'
import { useBlogStore } from '../stores/blogStore'
import { sanitizeHtml } from '../utils/sanitizeHtml'

const route = useRoute()
const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const blogStore = useBlogStore()

const safeContent = computed(() => {
  const content = post.value?.content
  const raw = typeof content === 'object' && content !== null ? (content[langStore.currentLang] || content.ar || '') : (content || '')
  return sanitizeHtml(raw)
})

const postLoading = ref(true)
const post = computed(() => blogStore.getPostBySlug(route.params.slug) || null)

const loadPost = async () => {
  postLoading.value = true
  await blogStore.fetchPostBySlug(route.params.slug)
  postLoading.value = false
}

onMounted(loadPost)
watch(() => route.params.slug, loadPost)
</script>
