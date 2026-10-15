import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useLanguageStore = defineStore('language', () => {
  const currentLang = ref(localStorage.getItem('raseel_lang') || 'ar')

  const isRtl = computed(() => currentLang.value === 'ar')

  const setLanguage = (lang) => {
    currentLang.value = lang
    localStorage.setItem('raseel_lang', lang)
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }

  const toggleLanguage = () => {
    setLanguage(currentLang.value === 'ar' ? 'en' : 'ar')
  }

  // Initialize on load
  document.documentElement.lang = currentLang.value
  document.documentElement.dir = currentLang.value === 'ar' ? 'rtl' : 'ltr'

  // Translation helper
  const t = (obj) => {
    if (!obj) return ''
    if (typeof obj === 'string') return obj
    return obj[currentLang.value] || obj['ar'] || obj['en'] || ''
  }

  return {
    currentLang,
    isRtl,
    setLanguage,
    toggleLanguage,
    t
  }
})
