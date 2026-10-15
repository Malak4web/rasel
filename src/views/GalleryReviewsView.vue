<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
    <!-- Page Header Banner with High-Res Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-16 px-6 sm:px-12 text-center shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=2000&q=85"
          alt="Travel Memories & Experiences"
          class="w-full h-full object-cover object-center"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
          📸 {{ langStore.t({ ar: 'تجارب المسافرين الحقيقية', en: 'Traveler Stories & Gallery' }) }}
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
          {{ langStore.t({ ar: 'معرض الصور وتجارب عملاء رسيل', en: 'Photo Gallery & Traveler Testimonials' }) }}
        </h1>
        <p class="text-sm sm:text-base text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ langStore.t({
            ar: 'لحظات حقيقية وذكريات سعيدة عاشها عملاؤنا حول العالم. شاهد الصور واقرأ التقييمات الموثقة.',
            en: 'Real moments and delightful memories lived by our guests across the globe. Explore photos and authentic feedback.'
          }) }}
        </p>
      </div>
    </div>

    <!-- Stats Banner -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
      <div class="bg-white p-6 rounded-3xl border border-slate-200 text-center shadow-sm">
        <div class="text-3xl font-black text-amber-600 font-display">4.9 / 5</div>
        <div class="text-xs text-slate-600 mt-1 font-bold">{{ langStore.t({ ar: 'متوسط التقييم العام', en: 'Average Rating' }) }}</div>
      </div>
      <div class="bg-white p-6 rounded-3xl border border-slate-200 text-center shadow-sm">
        <div class="text-3xl font-black text-slate-900 font-display">200K+</div>
        <div class="text-xs text-slate-600 mt-1 font-bold">{{ langStore.t({ ar: 'عميل سعيد في الكويت', en: 'Happy Clients' }) }}</div>
      </div>
      <div class="bg-white p-6 rounded-3xl border border-slate-200 text-center shadow-sm">
        <div class="text-3xl font-black text-emerald-600 font-display">99%</div>
        <div class="text-xs text-slate-600 mt-1 font-bold">{{ langStore.t({ ar: 'نسبة الرضا والعودة', en: 'Retention Rate' }) }}</div>
      </div>
      <div class="bg-white p-6 rounded-3xl border border-slate-200 text-center shadow-sm">
        <div class="text-3xl font-black text-amber-500 font-display">300+</div>
        <div class="text-xs text-slate-600 mt-1 font-bold">{{ langStore.t({ ar: 'رحلة سنوية ناجحة', en: 'Annual Tours' }) }}</div>
      </div>
    </div>

    <!-- Photo Gallery Showcase -->
    <div class="space-y-6">
      <h2 class="text-2xl font-bold text-slate-900 flex items-center gap-2">
        <span>🖼️</span>
        <span>{{ langStore.t({ ar: 'لقطات من رحلات عملائنا السابقة', en: 'Snapshots from Recent Tours' }) }}</span>
      </h2>

      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        <div
          v-for="(photo, pIdx) in galleryPhotos"
          :key="pIdx"
          class="relative h-60 rounded-3xl overflow-hidden group border border-slate-200 shadow-sm"
        >
          <img :src="photo.url" :alt="photo.caption" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
            <span class="text-xs text-amber-300 font-extrabold drop-shadow">{{ photo.caption }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Client Testimonials Grid -->
    <div class="space-y-6">
      <h2 class="text-2xl font-bold text-slate-900 flex items-center gap-2">
        <span>⭐</span>
        <span>{{ langStore.t({ ar: 'تقييمات وآراء معتمدة', en: 'Verified Client Reviews' }) }}</span>
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          v-for="rev in reviewsData"
          :key="rev.id"
          class="bg-white p-7 rounded-3xl border border-slate-200 space-y-4 shadow-sm"
        >
          <div class="flex items-center text-amber-500 text-sm">
            ★★★★★
          </div>
          <p class="text-xs text-slate-700 leading-relaxed italic font-medium">
            "{{ langStore.t(rev.comment) }}"
          </p>
          <div class="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <div>
              <div class="font-bold text-slate-900">{{ rev.name }}</div>
              <div class="text-slate-500 text-[11px] font-medium">{{ rev.role }} • {{ rev.country }}</div>
            </div>
            <span class="text-[10px] px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-bold">
              {{ rev.trip }}
            </span>
          </div>
        </div>
      </div>
    </div>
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
