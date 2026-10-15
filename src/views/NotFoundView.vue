<template>
  <div class="wrap py-20 sm:py-28" :dir="langStore.isRtl ? 'rtl' : 'ltr'">
    <div class="max-w-xl mx-auto flex flex-col items-center text-center">
      <span class="h-14 w-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
        <AppIcon name="plane" :size="26" />
      </span>
      <div class="mt-6 text-7xl sm:text-8xl font-extrabold text-slate-900 tabular leading-none" aria-hidden="true">404</div>
      <h1 class="mt-5 text-2xl sm:text-3xl font-extrabold text-slate-900">
        {{ langStore.t({ ar: 'الصفحة غير موجودة', en: 'Page not found' }) }}
      </h1>
      <p class="mt-3 text-[15px] text-slate-600 leading-relaxed">
        {{ langStore.t({ ar: 'الرابط الذي فتحته غير صحيح أو تم نقل الصفحة.', en: 'The link you followed is wrong or the page has moved.' }) }}
      </p>
      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <router-link to="/" class="btn-primary">
          {{ langStore.t({ ar: 'العودة للرئيسية', en: 'Back to home' }) }}
        </router-link>
        <router-link to="/packages" class="btn-secondary">
          {{ langStore.t({ ar: 'تصفح البرامج السياحية', en: 'Browse packages' }) }}
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useLanguageStore } from '../stores/languageStore'

const langStore = useLanguageStore()
</script>
