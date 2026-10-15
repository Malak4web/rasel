<template>
  <div class="pb-24">
    <!-- Page header -->
    <section class="wrap pt-10 sm:pt-12">
      <div class="max-w-3xl">
        <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900">
          {{ langStore.t({ ar: 'خصومات وباقات سفر لفترة محدودة', en: 'Limited-Time Vacation Offers' }) }}
        </h1>
        <p class="mt-1.5 text-slate-500">{{ langStore.t({ ar: 'عروض حصرية وموسمية استثنائية', en: 'Exclusive Seasonal Deals' }) }}</p>
        <p class="mt-4 text-[15px] leading-relaxed text-slate-600">
          {{ langStore.t({
            ar: 'استفد من أسعارنا الحصرية لشتاء وخريف 2026 مع امتيازات استثنائية تشمل ترقيات الغرف والأنشطة الإضافية المجانية.',
            en: 'Take advantage of our promotional 2026 packages featuring complimentary room upgrades and free excursions.'
          }) }}
        </p>
      </div>

      <div class="mt-8 relative h-44 sm:h-60 2xl:h-72 rounded-3xl overflow-hidden bg-slate-200">
        <img
          src="https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=2000&q=85"
          alt="Exclusive Travel Offers"
          class="absolute inset-0 w-full h-full object-cover object-center ken-burns"
          fetchpriority="high"
        />
      </div>
    </section>

    <!-- Offers Grid -->
    <section class="wrap pt-12">
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
        <article
          v-for="(offer, i) in specialOffersData"
          :key="offer.id"
          v-reveal="i % 3"
          class="group lift flex flex-col rounded-2xl bg-white border border-slate-200 overflow-hidden"
        >
          <div class="relative aspect-[4/3] 2xl:aspect-[16/10] overflow-hidden">
            <img :src="offer.image" :alt="langStore.t(offer.title)" loading="lazy" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
            <span class="absolute top-3 start-3 px-2.5 py-1 rounded-lg bg-amber-400 text-white text-xs font-bold shadow-card">
              {{ offer.discount }}
            </span>
            <span class="absolute bottom-3 start-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white text-slate-900 text-xs font-bold shadow-card">
              <AppIcon name="clock" :size="14" class="text-amber-600" />
              {{ langStore.t({ ar: 'ساري حتى: ' + offer.validUntil, en: 'Valid until: ' + offer.validUntil }) }}
            </span>
          </div>

          <div class="flex-1 flex flex-col p-5">
            <div class="flex items-center gap-1.5 text-[13px] font-bold text-amber-600">
              <AppIcon name="tag" :size="15" />
              {{ langStore.t(offer.tag || offer.badge || { ar: 'عرض خاص', en: 'Special Offer' }) }}
            </div>
            <h3 class="mt-2 text-[17px] font-bold leading-snug text-slate-900 line-clamp-2">{{ langStore.t(offer.title) }}</h3>
            <p class="mt-2 text-sm text-slate-500 leading-relaxed line-clamp-3">{{ langStore.t(offer.description || { ar: 'عرض سياحي مميز لفترة محدودة من شركة رسيل للسياحة.', en: 'Special limited time travel offer from Raseel Travels.' }) }}</p>

            <div class="mt-auto pt-5 flex items-end justify-between gap-3 border-t border-slate-100 mt-5">
              <div>
                <div class="text-xs text-slate-400 line-through tabular">{{ offer.originalPriceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</div>
                <div class="text-2xl font-extrabold text-slate-900 tabular leading-tight">
                  {{ offer.offerPriceKWD || offer.dealPriceKWD }} <span class="text-sm font-medium text-slate-500">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
                </div>
              </div>
              <button @click="bookingStore.openBookingModal({ title: offer.title })" class="btn-primary btn-sm">
                {{ langStore.t({ ar: 'اغتنم العرض الآن', en: 'Claim Offer' }) }}
              </button>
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
import { useBookingStore } from '../stores/bookingStore'
import { useOffersStore } from '../stores/offersStore'

const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const offersStore = useOffersStore()

// Catalog data comes from the API
onMounted(() => {
  if (!offersStore.loaded) offersStore.fetchOffers()
})

const specialOffersData = computed(() => offersStore.offers)
</script>
