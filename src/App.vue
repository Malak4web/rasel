<template>
  <div :dir="langStore.isRtl ? 'rtl' : 'ltr'" class="min-h-screen flex flex-col bg-white text-slate-900" :class="showPublicChrome ? (hasActionBar ? 'has-actionbar' : 'has-tabbar') : ''">
    <!-- Public chrome is hidden on pages with their own header (login, dashboards) -->
    <Navbar v-if="showPublicChrome" />
    
    <main class="flex-grow flex flex-col">
      <router-view />
    </main>

    <Footer v-if="showPublicChrome" />
    <QuickBookingModal v-if="showPublicChrome" />
    <WhatsAppFloatingButton v-if="showPublicChrome" :class="hasActionBar ? 'hidden md:flex' : ''" />
    <!-- Phones: app-style bottom tabs (pages with their own bottom action bar hide them) -->
    <MobileTabBar v-if="showPublicChrome" :hidden="hasActionBar" />

    <!-- Toasts (stacked above the WhatsApp button when it is shown) -->
    <div data-testid="toast-stack" :class="showPublicChrome ? 'bottom-[calc(84px+env(safe-area-inset-bottom))] md:bottom-24' : 'bottom-6'" class="fixed left-4 sm:left-6 z-50 flex flex-col gap-3 pointer-events-none max-w-md w-[92vw] sm:w-96">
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
          role="status"
          class="pointer-events-auto rounded-2xl bg-white border border-slate-200 shadow-lift p-4"
        >
          <div class="flex items-start gap-3">
            <span class="h-9 w-9 shrink-0 rounded-full flex items-center justify-center" :class="toastTone[toast.type] || toastTone.info">
              <AppIcon :name="toastIcon[toast.type] || 'info'" :size="19" />
            </span>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2">
                <h4 class="text-sm font-bold text-slate-900">{{ toast.title }}</h4>
                <button
                  @click="notifyStore.remove(toast.id)"
                  class="p-1 -m-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                 :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })">
                  <AppIcon name="close" :size="16" />
                </button>
              </div>
              <p class="text-sm text-slate-600 leading-relaxed mt-0.5 break-words">
                {{ toast.message }}
              </p>
            </div>
          </div>
        </div>
      </transition-group>
    </div>
  </div>
</template>

<script setup>
import { computed, watch, defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'
import { useLanguageStore } from './stores/languageStore'
import { useNotificationStore } from './stores/notificationStore'
import Navbar from './components/Navbar.vue'

const Footer = defineAsyncComponent(() => import('./components/Footer.vue'))
const QuickBookingModal = defineAsyncComponent(() => import('./components/QuickBookingModal.vue'))
const WhatsAppFloatingButton = defineAsyncComponent(() => import('./components/WhatsAppFloatingButton.vue'))
const MobileTabBar = defineAsyncComponent(() => import('./components/MobileTabBar.vue'))

const route = useRoute()
const langStore = useLanguageStore()
const notifyStore = useNotificationStore()

// Pages with layout: 'app' render their own header, so the public Navbar/Footer/widgets stay out
// Icon and tint per toast type
const toastTone = { success: 'bg-emerald-50 text-emerald-600', error: 'bg-red-50 text-red-600', warning: 'bg-gold-soft text-gold-dark', info: 'bg-amber-50 text-amber-600' }
const toastIcon = { success: 'check-circle', error: 'alert', warning: 'info', info: 'info' }

const showPublicChrome = computed(() => route.meta.layout !== 'app')
// Package details carry their own sticky booking bar on phones instead of the tabs
const hasActionBar = computed(() => route.name === 'PackageDetail')

// Switching language re-titles the page right away
watch(() => langStore.currentLang, () => {
  if (route.meta.title) document.title = langStore.t(route.meta.title)
})
</script>
