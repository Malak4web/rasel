<template>
  <div class="fixed bottom-6 left-6 rtl:left-6 rtl:right-auto z-40 flex items-center gap-3">
    <!-- Popover message bubble -->
    <div class="hidden sm:flex items-center gap-2 bg-white/95 text-slate-800 border border-emerald-400/50 px-3.5 py-2 rounded-2xl shadow-xl text-xs font-bold backdrop-blur-md animate-bounce">
      <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
      <span>{{ langStore.t({ ar: 'تحدث معنا واتساب مباشر', en: 'Chat with us on WhatsApp' }) }}</span>
    </div>

    <!-- WhatsApp Button -->
    <a
      :href="'https://wa.me/' + companyInfo.whatsapp.replace('+', '') + '?text=' + encodeURIComponent(defaultMessage)"
      target="_blank"
      rel="noopener noreferrer"
      class="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-2xl shadow-emerald-500/40 hover:scale-105 active:scale-95 transition-all"
      :title="langStore.t({ ar: 'واتساب شركة رسيل للسياحة', en: 'WhatsApp Raseel Travels' })"
    >
      <svg class="w-7 h-7 fill-current" viewBox="0 0 24 24">
        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.969.54 1.772.846 2.791.846 3.181 0 5.767-2.586 5.768-5.766.001-3.18-2.585-5.766-5.768-5.766zm9.969 5.828c0 5.523-4.477 10-10 10-1.748 0-3.387-.45-4.819-1.239l-4.181 1.092 1.111-4.062c-.896-1.488-1.411-3.23-1.411-5.091 0-5.523 4.477-10 10-10s10 4.477 10 10z"/>
      </svg>
    </a>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { companyInfo } from '../data/travelData'

const langStore = useLanguageStore()

const defaultMessage = computed(() => {
  return langStore.currentLang === 'ar'
    ? 'مرحباً شركة رسيل للسياحة، أود الاستفسار عن باقات السفر المتاحة وتفاصيل الحجز.'
    : 'Hello Raseel Travels, I would like to inquire about available travel packages and booking details.'
})
</script>
