<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
    <!-- Page Header Banner with High-Res Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-16 px-6 sm:px-12 text-center shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=2000&q=85"
          alt="Exclusive Travel Offers"
          class="w-full h-full object-cover object-center"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
          🔥 {{ langStore.t({ ar: 'عروض حصرية وموسمية استثنائية', en: 'Exclusive Seasonal Deals' }) }}
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
          {{ langStore.t({ ar: 'خصومات وباقات سفر لفترة محدودة', en: 'Limited-Time Vacation Offers' }) }}
        </h1>
        <p class="text-sm sm:text-base text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ langStore.t({
            ar: 'استفد من أسعارنا الحصرية لشتاء وخريف 2026 مع امتيازات استثنائية تشمل ترقيات الغرف والأنشطة الإضافية المجانية.',
            en: 'Take advantage of our promotional 2026 packages featuring complimentary room upgrades and free excursions.'
          }) }}
        </p>
      </div>
    </div>

    <!-- Offers Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div
        v-for="offer in specialOffersData"
        :key="offer.id"
        class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col md:flex-row hover:border-amber-400 hover:shadow-xl transition-all"
      >
        <div class="md:w-1/2 h-64 md:h-auto relative overflow-hidden">
          <img :src="offer.image" :alt="langStore.t(offer.title)" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent"></div>
          
          <div class="absolute top-4 right-4 rtl:right-4 rtl:left-auto">
            <span class="px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-xs shadow-md">
              {{ offer.discount }}
            </span>
          </div>

          <div class="absolute bottom-4 left-4 rtl:left-4 rtl:right-auto text-[11px] font-bold text-slate-900 bg-white/95 px-3 py-1 rounded-xl shadow-sm backdrop-blur-md">
            ⏰ {{ langStore.t({ ar: 'ساري حتى: ' + offer.validUntil, en: 'Valid until: ' + offer.validUntil }) }}
          </div>
        </div>

        <div class="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between space-y-4">
          <div class="space-y-3">
            <span class="text-xs font-black text-amber-700 uppercase">{{ langStore.t(offer.tag || offer.badge || { ar: 'عرض خاص', en: 'Special Offer' }) }}</span>
            <h3 class="text-xl font-bold text-slate-900">{{ langStore.t(offer.title) }}</h3>
            <p class="text-xs text-slate-600 leading-relaxed font-medium">{{ langStore.t(offer.description || { ar: 'عرض سياحي مميز لفترة محدودة من شركة رسيل للسياحة.', en: 'Special limited time travel offer from Raseel Travels.' }) }}</p>
          </div>

          <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div>
              <div class="text-xs text-slate-400 line-through">{{ offer.originalPriceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</div>
              <div class="text-2xl font-black text-amber-600 font-display">
                {{ offer.offerPriceKWD || offer.dealPriceKWD }} <span class="text-xs font-bold text-slate-700">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
              </div>
            </div>

            <button
              @click="bookingStore.openBookingModal({ title: offer.title })"
              class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow transition-all"
            >
              {{ langStore.t({ ar: 'اغتنم العرض الآن', en: 'Claim Offer' }) }}
            </button>
          </div>
        </div>
      </div>
    </div>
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
