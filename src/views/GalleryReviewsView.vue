<template>
  <div class="pb-24">
    <!-- Page header: title beside a hero photograph -->
    <section class="bg-slate-50 border-b border-slate-200">
      <div class="wrap py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
        <div class="max-w-2xl">
          <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            {{ langStore.t({ ar: 'معرض الصور وتجارب عملاء رسيل', en: 'Photo Gallery & Traveler Testimonials' }) }}
          </h1>
          <p class="mt-1.5 text-slate-500">{{ langStore.t({ ar: 'تجارب المسافرين الحقيقية', en: 'Traveler Stories & Gallery' }) }}</p>
          <p class="mt-5 text-[15px] sm:text-base text-slate-600 leading-relaxed">
            {{ langStore.t({
              ar: 'لحظات حقيقية وذكريات سعيدة عاشها عملاؤنا حول العالم. شاهد الصور واقرأ التقييمات الموثقة.',
              en: 'Real moments and delightful memories lived by our guests across the globe. Explore photos and authentic feedback.'
            }) }}
          </p>
        </div>
        <div class="relative h-56 sm:h-64 2xl:h-72 rounded-3xl overflow-hidden bg-slate-200">
          <img
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=2000&q=85"
            alt="Travel Memories & Experiences"
            class="absolute inset-0 w-full h-full object-cover ken-burns"
            fetchpriority="high"
          />
        </div>
      </div>

      <!-- Stats line -->
      <div class="wrap pb-10 sm:pb-12">
        <dl class="grid grid-cols-2 lg:grid-cols-4 gap-y-6 border-t border-slate-200 pt-8">
          <div class="flex flex-col-reverse px-2 sm:px-6">
            <dt class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'متوسط التقييم العام', en: 'Average Rating' }) }}</dt>
            <dd class="flex items-center gap-2 text-3xl font-extrabold text-slate-900 tabular">
              <AppIcon name="star" :size="22" class="fill-current text-gold" />
              <span dir="ltr">4.9 / 5</span>
            </dd>
          </div>
          <div class="flex flex-col-reverse px-2 sm:px-6 border-s border-slate-200">
            <dt class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'عميل سعيد في الكويت', en: 'Happy Clients' }) }}</dt>
            <dd class="text-3xl font-extrabold text-slate-900 tabular"><span dir="ltr">200K+</span></dd>
          </div>
          <div class="flex flex-col-reverse px-2 sm:px-6 lg:border-s border-slate-200">
            <dt class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'نسبة الرضا والعودة', en: 'Retention Rate' }) }}</dt>
            <dd class="text-3xl font-extrabold text-slate-900 tabular"><span dir="ltr">99%</span></dd>
          </div>
          <div class="flex flex-col-reverse px-2 sm:px-6 border-s border-slate-200">
            <dt class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'رحلة سنوية ناجحة', en: 'Annual Tours' }) }}</dt>
            <dd class="text-3xl font-extrabold text-slate-900 tabular"><span dir="ltr">300+</span></dd>
          </div>
        </dl>
      </div>
    </section>

    <!-- Photo Gallery Showcase -->
    <section class="wrap pt-16 sm:pt-20">
      <h2 v-reveal class="text-2xl sm:text-[2rem] font-extrabold text-slate-900 mb-8">
        {{ langStore.t({ ar: 'لقطات من رحلات عملائنا السابقة', en: 'Snapshots from Recent Tours' }) }}
      </h2>

      <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 auto-rows-[180px] sm:auto-rows-[220px] 2xl:auto-rows-[260px] gap-3 sm:gap-4">
        <figure
          v-for="(photo, pIdx) in galleryPhotos"
          :key="pIdx"
          v-reveal="pIdx % 3"
          class="group relative rounded-2xl overflow-hidden bg-slate-200"
          :class="pIdx === 0 ? 'col-span-2 row-span-2' : (pIdx === galleryPhotos.length - 1 ? 'col-span-2' : '')"
        >
          <img :src="photo.url" :alt="photo.caption" loading="lazy" class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
          <div class="absolute inset-0 tile-shade" aria-hidden="true"></div>
          <figcaption class="absolute bottom-0 inset-x-0 p-3 sm:p-4 text-white font-bold" :class="pIdx === 0 ? 'text-base sm:text-lg' : 'text-[13px] sm:text-sm'">
            {{ photo.caption }}
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- Client Testimonials Grid -->
    <section class="wrap pt-20 sm:pt-24">
      <h2 v-reveal class="text-2xl sm:text-[2rem] font-extrabold text-slate-900 mb-8">
        {{ langStore.t({ ar: 'تقييمات وآراء معتمدة', en: 'Verified Client Reviews' }) }}
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <figure
          v-for="(rev, i) in reviewsData"
          :key="rev.id"
          v-reveal="i % 3"
          class="lift flex flex-col rounded-2xl bg-slate-50 border border-transparent p-6"
        >
          <div class="flex gap-0.5 text-gold" :aria-label="langStore.t({ ar: '5 من 5', en: '5 of 5' })">
            <AppIcon v-for="s in 5" :key="s" name="star" :size="17" class="fill-current" />
          </div>
          <blockquote class="mt-4 flex-1 text-[15px] leading-relaxed text-slate-700">
            "{{ langStore.t(rev.comment) }}"
          </blockquote>
          <figcaption class="mt-5 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <span class="h-10 w-10 shrink-0 rounded-full bg-white border border-slate-200 flex items-center justify-center font-bold text-amber-600" aria-hidden="true">{{ (rev.name || '?').trim().charAt(0) }}</span>
              <div class="min-w-0">
                <div class="font-bold text-slate-900 truncate">{{ rev.name }}</div>
                <div class="text-[13px] text-slate-500 truncate">{{ rev.role }} • {{ rev.country }}</div>
              </div>
            </div>
            <span class="text-xs px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 max-w-[45%] truncate">
              {{ rev.trip }}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useReviewsStore } from '../stores/reviewsStore'

const langStore = useLanguageStore()
const reviewsStore = useReviewsStore()

// Catalog data comes from the API
onMounted(() => {
  if (!reviewsStore.loaded) reviewsStore.fetchReviews()
})

const reviewsData = computed(() => reviewsStore.reviews.filter(r => r.approved !== false))

const galleryPhotos = [
  { url: 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=600&q=80', caption: 'منتجعات البحر الأحمر - شرم الشيخ' },
  { url: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=600&q=80', caption: 'سحر البوسفور - إسطنبول' },
  { url: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=600&q=80', caption: 'كروز النيل ومعابد الأقصر' },
  { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', caption: 'شواطئ الغردقة الفيروزية' },
  { url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80', caption: 'برج خليفة ووسط مدينة دبي' },
  { url: 'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=600&q=80', caption: 'طبيعة جبال القوقاز - جورجيا' },
  { url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=600&q=80', caption: 'رحلات بحرية ويخوت خاصة' },
  { url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=600&q=80', caption: 'استرخاء في منتجعات 5 نجوم' }
]
</script>

<style scoped>
.tile-shade {
  background: linear-gradient(to top, rgba(15, 23, 42, 0.72) 0%, rgba(15, 23, 42, 0.15) 45%, rgba(15, 23, 42, 0) 65%);
}
</style>
