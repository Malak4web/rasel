<template>
  <div class="pb-24">
    <PageHero
      image="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=2000&q=80"
      :title="langStore.t({ ar: 'خصومات وباقات سفر لفترة محدودة', en: 'Limited-Time Vacation Offers' })"
      :subtitle="langStore.t({ ar: 'عروض حصرية وموسمية استثنائية', en: 'Exclusive Seasonal Deals' })"
      :description="langStore.t({ ar: 'استفد من أسعارنا الحصرية لشتاء وخريف 2026 مع امتيازات استثنائية تشمل ترقيات الغرف والأنشطة الإضافية المجانية.', en: 'Take advantage of our promotional 2026 packages featuring complimentary room upgrades and free excursions.' })"
      :crumb="langStore.t({ ar: 'العروض', en: 'Offers' })"
    />

    <!-- Offers Grid -->
    <section class="wrap pt-12">
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
        <article
          v-for="(offer, i) in specialOffersData"
          :key="offer.id"
          v-reveal="i % 3"
          class="group lift flex flex-col rounded-2xl bg-white border border-slate-200 overflow-hidden"
        >
          <div class="relative aspect-[16/10] sm:aspect-[4/3] 2xl:aspect-[16/10] overflow-hidden">
            <img :src="offer.image" :alt="langStore.t(offer.title)" loading="lazy" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
            <span v-if="offer.discountPercent" class="absolute top-3 start-3 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-900 text-xs font-bold shadow-card tabular">
              {{ langStore.t({ ar: 'خصم ' + offer.discountPercent + '%', en: offer.discountPercent + '% off' }) }}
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
import PageHero from '../components/ui/PageHero.vue'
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
