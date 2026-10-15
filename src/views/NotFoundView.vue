<template>
  <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-6" :dir="langStore.isRtl ? 'rtl' : 'ltr'">
    <div class="text-6xl font-black text-amber-500 font-display" aria-hidden="true">404</div>
    <h1 class="text-2xl font-black text-slate-900">
      {{ langStore.t({ ar: 'الصفحة غير موجودة', en: 'Page not found' }) }}
    </h1>
    <p class="text-sm text-slate-600">
      {{ langStore.t({ ar: 'الرابط الذي فتحته غير صحيح أو تم نقل الصفحة.', en: 'The link you followed is wrong or the page has moved.' }) }}
    </p>
    <div class="flex flex-wrap justify-center gap-3">
      <router-link to="/" class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs">
        {{ langStore.t({ ar: 'العودة للرئيسية', en: 'Back to home' }) }}
      </router-link>
      <router-link to="/packages" class="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs">
        {{ langStore.t({ ar: 'تصفح البرامج السياحية', en: 'Browse packages' }) }}
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { useLanguageStore } from '../stores/languageStore'

const langStore = useLanguageStore()
</script>
