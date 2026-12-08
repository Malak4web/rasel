<template>
  <div class="pb-24">
    <PageHero
      image="https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=2000&q=80"
      :title="langStore.t({ ar: 'خصومات وباقات سفر لفترة محدودة', en: 'Limited-Time Vacation Offers' })"
      :subtitle="langStore.t({ ar: 'عروض حصرية وموسمية استثنائية', en: 'Exclusive Seasonal Deals' })"
      :description="langStore.t({ ar: 'استفد من أسعارنا الحصرية لشتاء وخريف 2026 مع امتيازات استثنائية تشمل ترقيات الغرف والأنشطة الإضافية المجانية.', en: 'Take advantage of our promotional 2026 packages featuring complimentary room upgrades and free excursions.' })"
      :crumb="langStore.t({ ar: 'العروض', en: 'Offers' })"
    />

    <!-- Reels Offers -->
    <ReelsOffersSection />

    <!-- Offers Grid -->
    <section class="wrap pt-12">
      <div class="mb-7">
        <h2 class="text-2xl sm:text-[2rem] font-extrabold text-slate-900">
          {{ langStore.t({ ar: 'جميع العروض والخصومات المتاحة', en: 'All Available Promotional Deals' }) }}
        </h2>
        <p class="mt-1.5 text-slate-500">
          {{ langStore.t({ ar: 'تأكد من المدة المتبقية لكل عرض واحجز قبل انتهاء المهلة', en: 'Check the remaining time on each deal and book before the timer runs out' }) }}
        </p>
      </div>

      <div v-if="offersStore.loading && !offersStore.loaded" class="surface text-center py-16 px-6 text-sm text-slate-500">
        {{ langStore.t({ ar: 'جاري تحميل العروض...', en: 'Loading offers...' }) }}
      </div>
      <div v-else-if="offersStore.error" role="alert" class="surface text-center py-12 px-6 flex flex-col items-center">
        <p class="text-sm font-bold text-red-700">{{ offersStore.error }}</p>
        <button type="button" @click="offersStore.fetchOffers()" class="btn-primary btn-sm mt-4">
          {{ langStore.t({ ar: 'إعادة المحاولة', en: 'Retry' }) }}
        </button>
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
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
            <div class="absolute bottom-3 start-3">
              <OfferCountdown :offer="offer" />
            </div>
          </div>

          <div class="flex-1 flex flex-col p-5">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 text-[13px] font-bold text-amber-600">
                <AppIcon name="tag" :size="15" />
                {{ langStore.t(offer.tag || offer.badge || { ar: 'عرض خاص', en: 'Special Offer' }) }}
              </div>
              <span v-if="offer.validUntil" class="text-[11px] font-medium text-slate-400 tabular">
                {{ langStore.t({ ar: 'حتى ', en: 'Until ' }) }}{{ offer.validUntil }}
              </span>
            </div>

            <h3 class="mt-2 text-[17px] font-bold leading-snug text-slate-900 line-clamp-2">{{ langStore.t(offer.title) }}</h3>
            <p class="mt-2 text-sm text-slate-500 leading-relaxed line-clamp-3">{{ langStore.t(offer.description || { ar: 'عرض سياحي مميز لفترة محدودة من شركة رسيل للسياحة.', en: 'Special limited time travel offer from Raseel Travels.' }) }}</p>

            <div class="mt-auto pt-5 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 mt-5">
              <div>
                <div class="text-xs text-slate-400 line-through tabular">{{ offer.originalPriceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</div>
                <div class="text-2xl font-extrabold text-slate-900 tabular leading-tight">
                  {{ offer.offerPriceKWD || offer.dealPriceKWD }} <span class="text-sm font-medium text-slate-500">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <a
                  :href="whatsAppForOffer(offer)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl border border-slate-300 text-emerald-600 hover:border-emerald-400 hover:bg-emerald-50 transition-colors"
                  :aria-label="langStore.t({ ar: 'استفسار واتساب عن العرض', en: 'Inquire via WhatsApp' })"
                  :title="langStore.t({ ar: 'استفسار واتساب عن العرض', en: 'Inquire via WhatsApp' })"
                >
                  <AppIcon name="whatsapp" :size="19" />
                </a>
                <button
                  :disabled="isOfferExpired(offer, nowTick)"
                  @click="bookingStore.openBookingModal({ title: offer.title })"
                  class="btn-primary btn-sm"
                  :class="isOfferExpired(offer, nowTick) ? 'opacity-50 cursor-not-allowed' : ''"
                >
                  {{ isOfferExpired(offer, nowTick) ? langStore.t({ ar: 'انتهى العرض', en: 'Offer Expired' }) : langStore.t({ ar: 'اغتنم العرض الآن', en: 'Claim Offer' }) }}
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup>
import PageHero from '../components/ui/PageHero.vue'
import OfferCountdown from '../components/ui/OfferCountdown.vue'
import ReelsOffersSection from '../components/ReelsOffersSection.vue'
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useBookingStore } from '../stores/bookingStore'
import { useOffersStore } from '../stores/offersStore'
import { companyInfo } from '../data/travelData'
import { isOfferExpired } from '../utils/offerTimer'

const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const offersStore = useOffersStore()

const nowTick = ref(Date.now())
let tickTimer = null

// Catalog data comes from the API
onMounted(() => {
  if (!offersStore.loaded) offersStore.fetchOffers()
  tickTimer = setInterval(() => { nowTick.value = Date.now() }, 1000)
})
onUnmounted(() => {
  if (tickTimer) clearInterval(tickTimer)
})

const specialOffersData = computed(() => offersStore.offers)

const whatsAppForOffer = (offer) => {
  const title = langStore.t(offer.title)
  const price = offer.offerPriceKWD || offer.dealPriceKWD
  const text = langStore.t({
    ar: `مرحباً شركة رسيل للسياحة، أود الاستفسار وحجز عرض: ${title} (${price} د.ك)`,
    en: `Hello Raseel Travels, I would like to inquire about and book the offer: ${title} (${price} KWD)`
  })
  return `https://wa.me/${companyInfo.whatsapp.replace('+', '')}?text=${encodeURIComponent(text)}`
}
</script>
