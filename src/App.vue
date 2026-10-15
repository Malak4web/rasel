<template>
  <div :dir="langStore.isRtl ? 'rtl' : 'ltr'" class="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-amber-400 selection:text-slate-950">
    <!-- Public chrome is hidden on pages with their own header (login, dashboards) -->
    <Navbar v-if="showPublicChrome" />
    
    <main class="flex-grow flex flex-col">
      <router-view />
    </main>

    <Footer v-if="showPublicChrome" />
    <QuickBookingModal v-if="showPublicChrome" />
    <WhatsAppFloatingButton v-if="showPublicChrome" />

    <!-- Global Luxury Toast Notifications (stacked above the WhatsApp button when it is shown) -->
    <div data-testid="toast-stack" :class="showPublicChrome ? 'bottom-24' : 'bottom-6'" class="fixed left-6 z-50 flex flex-col gap-3 pointer-events-none max-w-md w-[92vw] sm:w-96">
      <transition-group
        enter-active-class="transform transition ease-out duration-300"
        enter-from-class="translate-y-4 opacity-0 scale-95"
        enter-to-class="translate-y-0 opacity-100 scale-100"
        leave-active-class="transition ease-in duration-200"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95 -translate-y-2"
      >
        <div
          v-for="toast in notifyStore.notifications"
          :key="toast.id"
          class="pointer-events-auto relative overflow-hidden rounded-2xl bg-slate-950/95 backdrop-blur-xl border shadow-2xl transition-all p-4 text-white"
          :class="{
            'border-amber-400/50 shadow-amber-500/10': toast.type === 'success',
            'border-red-500/50 shadow-red-500/10': toast.type === 'error',
            'border-amber-500/50 shadow-amber-500/10': toast.type === 'warning',
            'border-blue-500/50 shadow-blue-500/10': toast.type === 'info'
          }"
        >
          <div class="flex items-start gap-3.5">
            <!-- Glowing Icon Badge -->
            <div
              class="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 shadow-inner"
              :class="{
                'bg-amber-400/20 text-amber-300 border border-amber-400/30': toast.type === 'success',
                'bg-red-500/20 text-red-300 border border-red-500/30': toast.type === 'error',
                'bg-amber-500/20 text-amber-300 border border-amber-500/30': toast.type === 'warning',
                'bg-blue-500/20 text-blue-300 border border-blue-500/30': toast.type === 'info'
              }"
            >
              {{ toast.type === 'success' ? '✨' : toast.type === 'error' ? '⚠️' : toast.type === 'warning' ? '🔔' : 'ℹ️' }}
            </div>

            <!-- Content -->
            <div class="flex-1 min-w-0 pt-0.5">
              <div class="flex items-center justify-between gap-2">
                <h4 class="text-xs font-black text-white tracking-tight flex items-center gap-1.5">
                  <span>{{ toast.title }}</span>
                  <span
                    v-if="toast.type === 'success'"
                    class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block"
                  ></span>
                </h4>
                <button
                  @click="notifyStore.remove(toast.id)"
                  class="text-slate-400 hover:text-amber-400 text-xs font-bold p-1 rounded-lg hover:bg-slate-900 transition-colors"
                 :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })">
                  <span aria-hidden="true">✕</span>
                </button>
              </div>
              <p class="text-xs text-slate-300 font-medium leading-relaxed mt-1 break-words">
                {{ toast.message }}
              </p>
            </div>
          </div>

          <!-- Bottom Glow Progress Line -->
          <div
            class="absolute bottom-0 left-0 right-0 h-0.5"
            :class="{
              'bg-gradient-to-r from-amber-400 to-amber-200': toast.type === 'success',
              'bg-gradient-to-r from-red-500 to-red-300': toast.type === 'error',
              'bg-gradient-to-r from-amber-500 to-yellow-300': toast.type === 'warning',
              'bg-gradient-to-r from-blue-500 to-sky-300': toast.type === 'info'
            }"
          ></div>
        </div>
      </transition-group>
    </div>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLanguageStore } from './stores/languageStore'
import { useNotificationStore } from './stores/notificationStore'
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'
import QuickBookingModal from './components/QuickBookingModal.vue'
import WhatsAppFloatingButton from './components/WhatsAppFloatingButton.vue'

const route = useRoute()
const langStore = useLanguageStore()
const notifyStore = useNotificationStore()

// Pages with layout: 'app' render their own header, so the public Navbar/Footer/widgets stay out
const showPublicChrome = computed(() => route.meta.layout !== 'app')

// Pages with their own layout take the title from the route; switching language re-titles them right away
// (public pages get their title from the SEO settings on navigation)
watch(() => langStore.currentLang, () => {
  if (route.meta.layout === 'app' && route.meta.title) document.title = langStore.t(route.meta.title)
})
</script>
