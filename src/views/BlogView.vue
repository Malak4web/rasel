<template>
  <div class="pb-24">
    <!-- Page header: title beside a hero photograph -->
    <section class="bg-slate-50 border-b border-slate-200">
      <div class="wrap py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
        <div class="max-w-2xl">
          <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            {{ langStore.t({ ar: 'نصائح وأدلة سياحية لرحلة مثالية', en: 'Expert Advice for Seamless Journeys' }) }}
          </h1>
          <p class="mt-1.5 text-slate-500">{{ langStore.t({ ar: 'مدونة رسيل وأدلة السفر السياحية', en: 'Travel Guides & Articles' }) }}</p>
          <p class="mt-5 text-[15px] sm:text-base text-slate-600 leading-relaxed">
            {{ langStore.t({
              ar: 'مقالات وأدلة سفر حصرية كتبها خبراؤنا لتساعدك في التخطيط لعطلتك، واختيار أفضل الفنادق والأنشطة.',
              en: 'Curated travel advice and insider tips to help you choose the finest resorts and destinations.'
            }) }}
          </p>
        </div>
        <div class="relative h-56 sm:h-64 2xl:h-72 rounded-3xl overflow-hidden bg-slate-200">
          <img
            src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=2000&q=85"
            alt="Travel Blog & Guides"
            class="absolute inset-0 w-full h-full object-cover ken-burns"
            fetchpriority="high"
          />
        </div>
      </div>
    </section>

    <!-- Posts: the newest one leads, the rest follow in a grid -->
    <section class="wrap pt-12 sm:pt-16">
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
        <article
          v-for="(post, i) in blogPostsData"
          :key="post.id"
          v-reveal="i % 3"
          class="group lift flex flex-col rounded-2xl bg-white border border-slate-200 overflow-hidden"
          :class="i === 0 ? 'md:col-span-2 xl:col-span-3 2xl:col-span-4 lg:flex-row' : ''"
        >
          <div
            class="relative shrink-0 overflow-hidden bg-slate-200"
            :class="i === 0 ? 'aspect-[16/9] lg:aspect-auto lg:w-1/2 lg:min-h-[340px] 2xl:w-3/5' : 'aspect-[16/10]'"
          >
            <img :src="post.image" :alt="langStore.t(post.title)" loading="lazy" class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
            <span class="absolute top-3 start-3 px-2.5 py-1 rounded-lg bg-white text-slate-900 text-xs font-bold shadow-card">
              {{ langStore.t(post.category) }}
            </span>
          </div>

          <div class="flex-1 flex flex-col" :class="i === 0 ? 'p-6 sm:p-8 lg:p-10 lg:justify-center' : 'p-5'">
            <div class="flex items-center gap-4 text-[13px] text-slate-500">
              <span class="flex items-center gap-1.5"><AppIcon name="calendar" :size="15" /> {{ post.date }}</span>
              <span class="flex items-center gap-1.5"><AppIcon name="clock" :size="15" /> {{ post.readTime }}</span>
            </div>

            <h2 class="mt-2.5 font-bold leading-snug text-slate-900" :class="i === 0 ? 'text-2xl sm:text-[1.75rem] font-extrabold' : 'text-[17px] line-clamp-2'">
              <router-link :to="'/blog/' + post.slug" class="hover:text-amber-600 transition-colors">
                {{ langStore.t(post.title) }}
              </router-link>
            </h2>

            <p class="mt-2 text-slate-500 leading-relaxed" :class="i === 0 ? 'text-[15px] max-w-xl' : 'text-sm line-clamp-3'">
              {{ langStore.t(post.summary) }}
            </p>

            <div class="pt-5 flex items-center justify-between gap-3" :class="i === 0 ? 'mt-6' : 'mt-auto border-t border-slate-100 mt-5'">
              <router-link :to="'/blog/' + post.slug" class="link-arrow">
                <span>{{ langStore.t({ ar: 'اقرأ الدليل كاملاً', en: 'Read Full Guide' }) }}</span>
                <AppIcon name="arrow" :size="16" flip />
              </router-link>

              <span class="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 font-bold" dir="ltr">
                SEO Optimized
              </span>
            </div>
          </div>
        </article>
      </div>
    </section>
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
