<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
    <!-- Page Header Banner with High-Res Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-16 px-6 sm:px-12 text-center shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=2000&q=85"
          alt="Travel FAQs & Inquiries"
          class="w-full h-full object-cover object-center"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
          ❓ {{ langStore.t({ ar: 'الأسئلة الشائعة وإجاباتها المعتمدة', en: 'Frequently Asked Questions' }) }}
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
          {{ langStore.t({ ar: 'كل ما تحتاج لمعرفته قبل الحجز', en: 'Everything You Need to Know' }) }}
        </h1>
        <p class="text-sm sm:text-base text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ langStore.t({
            ar: 'جمعنا لك أهم الإجابات عن إجراءات السفر، الأسعار، بوابة الوكلاء B2B، وسياسات التعديل والإلغاء.',
            en: 'Answers to the most common inquiries regarding bookings, pricing, B2B portal, and cancellation rules.'
          }) }}
        </p>
      </div>
    </div>

    <!-- Search in FAQ -->
    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
      <span class="text-slate-400 text-lg">🔍</span>
      <input
        v-model="searchQuery"
        type="text"
        class="w-full bg-transparent text-slate-900 placeholder-slate-400 text-sm focus:outline-none"
        :placeholder="langStore.t({ ar: 'ابحث في الأسئلة الشائعة (مثال: طيران، وكلاء، إلغاء، تأشيرة)...', en: 'Search FAQ (e.g., flights, agents, cancellation, visa)...' })"
      />
    </div>

    <!-- Accordion List -->
    <div class="space-y-4">
      <div
        v-for="(faq, index) in filteredFaqs"
        :key="index"
        class="bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all shadow-sm"
        :class="activeIndex === index ? 'border-amber-400 ring-1 ring-amber-400/30' : 'hover:border-slate-300'"
      >
        <button
          @click="toggleIndex(index)"
          class="w-full p-6 text-right rtl:text-right ltr:text-left flex items-center justify-between gap-4 font-bold text-slate-900 text-base focus:outline-none"
        >
          <span class="flex items-center gap-3">
            <span class="text-amber-800 text-xs px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 font-bold">
              {{ langStore.t(faq.category) }}
            </span>
            <span>{{ langStore.t(faq.question) }}</span>
          </span>
          <span class="text-amber-600 text-lg transition-transform duration-300" :class="activeIndex === index ? 'rotate-180' : ''">
            ▼
          </span>
        </button>

        <div v-show="activeIndex === index" class="px-6 pb-6 pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 font-medium">
          {{ langStore.t(faq.answer) }}
        </div>
      </div>
    </div>

    <!-- Help Strip -->
    <div class="rounded-3xl bg-amber-50/80 border border-amber-200 p-8 text-center space-y-3">
      <h3 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'هل لديك سؤال آخر لم تجد إجابته هنا؟', en: 'Have another question not covered here?' }) }}</h3>
      <p class="text-xs text-slate-600 font-medium">{{ langStore.t({ ar: 'مستشارونا جاهزون للإجابة عليك فوراً عبر الهاتف أو الواتساب.', en: 'Our travel team is ready to assist you right away via hotline or WhatsApp.' }) }}</p>
      <div class="pt-2 flex justify-center gap-4">
        <router-link to="/contact" class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-sm">
          {{ langStore.t({ ar: 'تواصل معنا الآن', en: 'Contact Us Now' }) }}
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useFaqStore } from '../stores/faqStore'

const langStore = useLanguageStore()
const faqStore = useFaqStore()

// Catalog data comes from the API
onMounted(() => {
  if (!faqStore.loaded) faqStore.fetchFaqs()
})
const activeIndex = ref(0)
const searchQuery = ref('')

const toggleIndex = (idx) => {
  activeIndex.value = activeIndex.value === idx ? -1 : idx
}

const filteredFaqs = computed(() => {
  const faqs = faqStore.faqs
  if (!searchQuery.value.trim()) return faqs
  const q = searchQuery.value.toLowerCase().trim()
  return faqs.filter(f => {
    const qAr = (f.question?.ar || (typeof f.question === 'string' ? f.question : '')).toLowerCase()
    const aAr = (f.answer?.ar || (typeof f.answer === 'string' ? f.answer : '')).toLowerCase()
    const qEn = (f.question?.en || '').toLowerCase()
    const aEn = (f.answer?.en || '').toLowerCase()
    return qAr.includes(q) || aAr.includes(q) || qEn.includes(q) || aEn.includes(q)
  })
})
</script>
