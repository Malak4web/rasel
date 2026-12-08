<template>
  <div v-if="post" class="pb-24">
    <!-- Article header -->
    <header class="wrap pt-8 sm:pt-12">
      <div class="max-w-3xl mx-auto">
        <!-- Breadcrumb -->
        <nav class="flex items-center gap-2 text-[13px] text-slate-500 min-w-0">
          <router-link to="/" class="shrink-0 hover:text-amber-600 transition-colors">{{ langStore.t({ ar: 'الرئيسية', en: 'Home' }) }}</router-link>
          <AppIcon name="chevron" :size="14" class="text-slate-300" flip />
          <router-link to="/blog" class="shrink-0 hover:text-amber-600 transition-colors">{{ langStore.t({ ar: 'المدونة', en: 'Blog' }) }}</router-link>
          <AppIcon name="chevron" :size="14" class="text-slate-300" flip />
          <span class="truncate font-bold text-slate-700" aria-current="page">{{ langStore.t(post.title) }}</span>
        </nav>

        <div class="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-slate-500">
          <span class="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
            {{ langStore.t(post.category) }}
          </span>
          <span class="flex items-center gap-1.5"><AppIcon name="calendar" :size="15" /> {{ post.date }}</span>
          <span class="flex items-center gap-1.5"><AppIcon name="clock" :size="15" /> {{ post.readTime }}</span>
        </div>

        <h1 class="mt-4 text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold leading-tight text-slate-900">
          {{ langStore.t(post.title) }}
        </h1>
        <p class="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
          {{ langStore.t(post.summary) }}
        </p>
      </div>
    </header>

    <!-- Cover photograph -->
    <div class="wrap mt-8 sm:mt-10">
      <div class="relative max-w-6xl mx-auto h-64 sm:h-[26rem] 2xl:h-[30rem] rounded-3xl overflow-hidden bg-slate-200">
        <img :src="post.image" :alt="langStore.t(post.title)" class="absolute inset-0 w-full h-full object-cover ken-burns" fetchpriority="high" />
      </div>
    </div>

    <!-- Article Body -->
    <div class="wrap pt-10 sm:pt-14">
      <div class="article-body max-w-3xl mx-auto text-slate-700 text-[17px] leading-[1.9] space-y-5" v-html="safeContent">
      </div>
    </div>

    <!-- In-Article Booking CTA -->
    <div class="wrap pt-14">
      <div v-reveal class="aurora max-w-3xl mx-auto rounded-3xl bg-amber-50 border border-amber-100 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6" style="--aurora-opacity: 0.35">
        <div class="text-center sm:text-start">
          <h3 class="text-lg sm:text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'هل تخطط لزيارة هذه الوجهة قريباً؟', en: 'Planning to visit this destination soon?' }) }}</h3>
          <p class="mt-1.5 text-sm text-slate-600 leading-relaxed">{{ langStore.t({ ar: 'احصل على جدول رحلة مخصص وعروض حصرية من مستشاري رسيل للسياحة.', en: 'Get a custom itinerary and exclusive rates from Raseel travel specialists.' }) }}</p>
        </div>
        <button @click="bookingStore.openBookingModal()" class="btn-primary shrink-0 whitespace-nowrap">
          {{ langStore.t({ ar: 'طلب استشارة سياحية مجانية', en: 'Free Travel Consultation' }) }}
        </button>
      </div>
    </div>
  </div>

  <div v-else-if="postLoading" class="wrap text-center py-24 text-sm text-slate-500" role="status">{{ langStore.t({ ar: 'جاري تحميل المقال…', en: 'Loading article…' }) }}</div>
  <div v-else class="wrap py-24 flex flex-col items-center text-center">
    <span class="h-14 w-14 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
      <AppIcon name="pen" :size="24" />
    </span>
    <h2 class="mt-5 text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'المقال غير متوفر', en: 'Article Not Found' }) }}</h2>
    <router-link to="/blog" class="btn-primary btn-sm mt-6">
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
import { applyDetailSeo } from '../utils/seoHead'
import { companyInfo } from '../data/travelData'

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
let loadSeq = 0

const loadPost = async () => {
  const seq = ++loadSeq
  postLoading.value = true
  await blogStore.fetchPostBySlug(route.params.slug)
  if (seq === loadSeq) postLoading.value = false
}

watch([post, () => langStore.currentLang], ([current]) => {
  if (!current?.title) return
  const title = langStore.t(current.title)
  if (!title) return
  const summary = current.summary ? langStore.t(current.summary) : ''
  const pageUrl = `${companyInfo.website}/blog/${current.slug}`
  applyDetailSeo({
    title: `${title} | ${langStore.t({ ar: 'شركة رسيل للسياحة والسفر', en: 'Raseel Travel & Tourism' })}`,
    description: summary,
    image: current.image,
    path: `/blog/${current.slug}`,
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BlogPosting',
          headline: title,
          description: summary,
          image: current.image,
          datePublished: current.date || current.publishedAt || undefined,
          author: { '@type': 'Organization', name: current.author || 'Raseel Travels' },
          publisher: {
            '@type': 'Organization',
            name: 'شركة رسيل للسياحة والسفر | Raseel Travels & Tourism',
            logo: { '@type': 'ImageObject', url: `${companyInfo.website}/logo.png` }
          },
          mainEntityOfPage: pageUrl
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: langStore.t({ ar: 'الرئيسية', en: 'Home' }), item: `${companyInfo.website}/` },
            { '@type': 'ListItem', position: 2, name: langStore.t({ ar: 'المدونة', en: 'Blog' }), item: `${companyInfo.website}/blog` },
            { '@type': 'ListItem', position: 3, name: title, item: pageUrl }
          ]
        }
      ]
    }
  })
}, { immediate: true })

onMounted(loadPost)
watch(() => route.params.slug, loadPost)
</script>

<style scoped>
/* Typography for the sanitized article HTML */
.article-body :deep(h2) {
  margin-top: 2.25rem;
  font-size: 1.5rem;
  line-height: 1.35;
  font-weight: 800;
  color: #0F172A;
}
.article-body :deep(h3) {
  margin-top: 1.75rem;
  font-size: 1.2rem;
  line-height: 1.4;
  font-weight: 700;
  color: #0F172A;
}
.article-body :deep(strong) { font-weight: 700; color: #0F172A; }
.article-body :deep(a) { color: #7A5104; font-weight: 700; text-decoration: underline; }
.article-body :deep(a:hover) { color: #5C3D03; }
.article-body :deep(ul),
.article-body :deep(ol) { padding-inline-start: 1.4rem; }
.article-body :deep(ul) { list-style: disc; }
.article-body :deep(ol) { list-style: decimal; }
.article-body :deep(li) { margin-top: 0.4rem; }
.article-body :deep(li::marker) { color: #F5AD22; }
.article-body :deep(blockquote) {
  border-inline-start: 3px solid #FFC048;
  padding-inline-start: 1.1rem;
  color: #334155;
}
.article-body :deep(img) { border-radius: 1.125rem; width: 100%; height: auto; }
</style>
