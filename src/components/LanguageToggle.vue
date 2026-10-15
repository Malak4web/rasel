<template>
  <button
    type="button"
    data-testid="language-toggle"
    @click="langStore.toggleLanguage"
    :lang="langStore.currentLang === 'ar' ? 'en' : 'ar'"
    :aria-label="langStore.currentLang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'"
    class="px-3 py-2 rounded-xl text-xs font-bold transition-colors border"
    :class="dark
      ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-amber-400 border-slate-800'
      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'"
  >
    {{ langStore.currentLang === 'ar' ? 'English' : 'عربي' }}
  </button>
</template>

<script setup>
import { useLanguageStore } from '../stores/languageStore'

defineProps({ dark: { type: Boolean, default: false } })

const langStore = useLanguageStore()
</script>
