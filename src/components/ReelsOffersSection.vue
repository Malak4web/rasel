<template>
  <section v-if="reelOffers.length" class="wrap pt-12 md:pt-20">
    <div v-reveal class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
      <div>
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold mb-2.5">
          <AppIcon name="video" :size="14" class="text-amber-600" />
          <span>{{ langStore.t({ ar: 'عروض الريلز الحصرية', en: 'Exclusive Reels Offers' }) }}</span>
        </div>
        <h2 class="text-2xl sm:text-[2rem] font-extrabold text-slate-900">
          {{ langStore.t({ ar: 'عروض سريعة بأسعار لا تُفوّت', en: 'Flash Travel Reels & Deals' }) }}
        </h2>
        <p class="mt-1.5 text-slate-500">
          {{ langStore.t({ ar: 'شاهد أسرع عروضنا لفترة محدودة واحجز مباشرة أو تواصل معنا عبر واتساب', en: 'Watch our limited-time vertical deals and book directly or chat on WhatsApp' }) }}
        </p>
      </div>
      <router-link to="/offers" class="link-arrow">
        {{ langStore.t({ ar: 'عرض جميع العروض', en: 'View All Offers' }) }}
        <AppIcon name="arrow" :size="16" flip />
      </router-link>
    </div>

    <div class="swipe-rail grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <article
        v-for="(offer, i) in reelOffers"
        :key="offer.id"
        v-reveal="i % 4"
        class="group relative aspect-[9/16] rounded-3xl overflow-hidden bg-slate-900 border border-slate-200 shadow-card cursor-pointer"
        @click="openReelModal(offer)"
      >
        <!-- Reel Media -->
        <video
          v-if="offer.reelVideoUrl && !prefersReducedMotion"
          :poster="offer.image"
          autoplay
          muted
          loop
          playsinline
          webkit-playsinline
          disableremoteplayback
          preload="metadata"
          class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          @loadedmetadata="ensureReelPlay"
          @canplay="ensureReelPlay"
        >
          <source :src="offer.reelVideoUrl" type="video/mp4" />
        </video>
        <img
          v-else
          :src="offer.image"
          :alt="langStore.t(offer.title)"
          loading="lazy"
          class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
        />

        <!-- Scrim for text readability -->
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-slate-950/40" aria-hidden="true"></div>

        <!-- Top badges: Discount + Live Countdown -->
        <div class="absolute top-3.5 inset-x-3.5 flex flex-wrap items-center justify-between gap-2 z-10">
          <span v-if="offer.discountPercent" class="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-900 text-xs font-extrabold shadow-card tabular">
            {{ langStore.t({ ar: 'خصم ' + offer.discountPercent + '%', en: offer.discountPercent + '% OFF' }) }}
          </span>
          <OfferCountdown :offer="offer" compact dark />
        </div>

        <!-- Center Play Pill -->
        <button
          type="button"
          @click.stop="openReelModal(offer)"
          :aria-label="langStore.t({ ar: 'تشغيل عرض الريلز: ', en: 'Play reel offer: ' }) + langStore.t(offer.title)"
          class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/20 backdrop-blur-md border border-white/40 text-white flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
        >
          <AppIcon name="play" :size="24" class="fill-current" />
        </button>

        <!-- Bottom Info & Actions -->
        <div class="absolute bottom-0 inset-x-0 p-4 text-white z-10 space-y-3" @click.stop>
          <div>
            <span class="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
              <AppIcon name="tag" :size="13" />
              {{ langStore.t(offer.tag || offer.badge || { ar: 'عرض ريلز', en: 'Reel Deal' }) }}
            </span>
            <h3 class="mt-1 text-base font-extrabold leading-snug text-white line-clamp-2">
              {{ langStore.t(offer.title) }}
            </h3>
          </div>

          <div class="flex items-end justify-between gap-2">
            <div>
              <div class="text-[11px] text-slate-300 line-through tabular">{{ offer.originalPriceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</div>
              <div class="text-xl font-extrabold text-amber-400 tabular leading-tight">
                {{ offer.offerPriceKWD || offer.dealPriceKWD }} <span class="text-xs font-bold text-white">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
              </div>
            </div>

            <div class="flex items-center gap-1.5">
              <a
                :href="whatsAppForOffer(offer)"
                target="_blank"
                rel="noopener noreferrer"
                class="h-10 w-10 shrink-0 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-card transition-colors"
                :aria-label="langStore.t({ ar: 'استفسار واتساب عن العرض', en: 'Inquire on WhatsApp' })"
                :title="langStore.t({ ar: 'استفسار واتساب عن العرض', en: 'Inquire on WhatsApp' })"
              >
                <AppIcon name="whatsapp" :size="18" />
              </a>
              <button
                type="button"
                :disabled="isOfferExpired(offer, nowTick)"
                @click="bookingStore.openBookingModal({ title: offer.title })"
                class="h-10 px-3.5 rounded-xl text-xs font-extrabold transition-colors"
                :class="isOfferExpired(offer, nowTick) ? 'bg-slate-700 text-slate-400 cursor-not-allowed' : 'bg-amber-400 hover:bg-amber-300 text-slate-900'"
              >
                {{ isOfferExpired(offer, nowTick) ? langStore.t({ ar: 'منتهي', en: 'Expired' }) : langStore.t({ ar: 'احجز العرض', en: 'Claim' }) }}
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>

    <!-- Reel Viewer Modal -->
    <div
      v-if="activeReel"
      v-dialog="closeReelModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn phone-sheet-host"
      @click="closeReelModal"
    >
      <div class="phone-sheet relative w-full max-w-md rounded-3xl bg-slate-900 text-white overflow-hidden shadow-2xl border border-white/10" @click.stop>
        <div class="relative aspect-[9/14] max-h-[65vh] bg-black">
          <video
            v-if="activeReel.reelVideoUrl"
            :src="activeReel.reelVideoUrl"
            :poster="activeReel.image"
            autoplay
            :muted="isMuted"
            loop
            playsinline
            controls
            class="w-full h-full object-cover"
          ></video>
          <img
            v-else
            :src="activeReel.image"
            :alt="langStore.t(activeReel.title)"
            class="w-full h-full object-cover"
          />

          <div class="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
            <OfferCountdown :offer="activeReel" dark />
            <div class="flex items-center gap-1.5">
              <button
                v-if="activeReel.reelVideoUrl"
                type="button"
                @click="isMuted = !isMuted"
                class="w-9 h-9 rounded-full bg-slate-900/75 text-white flex items-center justify-center hover:bg-slate-800 transition-colors"
                :aria-label="isMuted ? langStore.t({ ar: 'تشغيل الصوت', en: 'Unmute' }) : langStore.t({ ar: 'كتم الصوت', en: 'Mute' })"
              >
                <AppIcon :name="isMuted ? 'volume-off' : 'volume-on'" :size="17" />
              </button>
              <button
                type="button"
                @click="closeReelModal"
                class="w-9 h-9 rounded-full bg-slate-900/75 text-white flex items-center justify-center hover:bg-slate-800 transition-colors"
                :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"
              >
                <AppIcon name="close" :size="18" />
              </button>
            </div>
          </div>
        </div>

        <div class="p-5 space-y-4">
          <div>
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-bold text-amber-400">{{ langStore.t(activeReel.tag || { ar: 'عرض ريلز', en: 'Reel Deal' }) }}</span>
              <span v-if="activeReel.discountPercent" class="px-2 py-0.5 rounded-md bg-amber-400 text-slate-900 text-xs font-extrabold tabular">
                {{ langStore.t({ ar: 'خصم ' + activeReel.discountPercent + '%', en: activeReel.discountPercent + '% OFF' }) }}
              </span>
            </div>
            <h3 class="mt-1 text-lg font-extrabold text-white">{{ langStore.t(activeReel.title) }}</h3>
            <p class="mt-1.5 text-sm text-slate-300 leading-relaxed">{{ langStore.t(activeReel.description) }}</p>
          </div>

          <div class="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
            <div>
              <div class="text-xs text-slate-400 line-through tabular">{{ activeReel.originalPriceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</div>
              <div class="text-2xl font-extrabold text-amber-400 tabular">
                {{ activeReel.offerPriceKWD || activeReel.dealPriceKWD }} <span class="text-sm font-medium text-white">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <a
                :href="whatsAppForOffer(activeReel)"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-whatsapp btn-sm"
              >
                <AppIcon name="whatsapp" :size="17" />
                <span>{{ langStore.t({ ar: 'واتساب', en: 'WhatsApp' }) }}</span>
              </a>
              <button
                type="button"
                :disabled="isOfferExpired(activeReel, nowTick)"
                @click="claimFromModal(activeReel)"
                class="btn-primary btn-sm"
                :class="isOfferExpired(activeReel, nowTick) ? 'opacity-50 cursor-not-allowed' : ''"
              >
                {{ isOfferExpired(activeReel, nowTick) ? langStore.t({ ar: 'انتهى العرض', en: 'Expired' }) : langStore.t({ ar: 'احجز الآن', en: 'Book Now' }) }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useOffersStore } from '../stores/offersStore'
import { useBookingStore } from '../stores/bookingStore'
import { companyInfo } from '../data/travelData'
import { isOfferExpired } from '../utils/offerTimer'
import OfferCountdown from './ui/OfferCountdown.vue'

const langStore = useLanguageStore()
const offersStore = useOffersStore()
const bookingStore = useBookingStore()

const nowTick = ref(Date.now())
let tickTimer = null
onMounted(() => { tickTimer = setInterval(() => { nowTick.value = Date.now() }, 1000) })
onUnmounted(() => { if (tickTimer) clearInterval(tickTimer) })

const prefersReducedMotion = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const ensureReelPlay = (event) => {
  const el = event?.target
  if (!el || prefersReducedMotion) return
  el.muted = true
  el.defaultMuted = true
  el.playsInline = true
  el.setAttribute('muted', '')
  el.setAttribute('playsinline', '')
  el.setAttribute('webkit-playsinline', '')
  el.play?.().catch(() => {})
}

const reelOffers = computed(() => {
  const active = offersStore.offers.filter(o => o.active !== false)
  const reels = active.filter(o => o.isReel)
  return (reels.length ? reels : active).slice(0, 4)
})

const activeReel = ref(null)
const isMuted = ref(true)

const openReelModal = (offer) => {
  isMuted.value = true
  activeReel.value = offer
}

const closeReelModal = () => {
  activeReel.value = null
}

const claimFromModal = (offer) => {
  closeReelModal()
  bookingStore.openBookingModal({ title: offer.title })
}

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
