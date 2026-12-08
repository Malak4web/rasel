<template>
  <div class="pb-24">
    <PageHero
      image="https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=2000&q=80"
      :title="langStore.t({ ar: 'كل ما تحتاج لمعرفته قبل الحجز', en: 'Everything You Need to Know' })"
      :subtitle="langStore.t({ ar: 'الأسئلة الشائعة وإجاباتها المعتمدة', en: 'Frequently Asked Questions' })"
      :description="langStore.t({ ar: 'جمعنا لك أهم الإجابات عن إجراءات السفر، الأسعار، بوابة الوكلاء B2B، وسياسات التعديل والإلغاء.', en: 'Answers to the most common inquiries regarding bookings, pricing, B2B portal, and cancellation rules.' })"
      :crumb="langStore.t({ ar: 'الأسئلة الشائعة', en: 'FAQ' })"
    />

    <div class="wrap pt-10 sm:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
      <div class="lg:col-span-8 2xl:col-span-7">
        <!-- Search in FAQ -->
        <div class="relative">
          <AppIcon name="search" :size="18" class="absolute top-1/2 -translate-y-1/2 start-4 text-slate-400 pointer-events-none" />
          <input
            v-model="searchQuery"
            type="text"
            class="field ps-11"
            :aria-label="langStore.t({ ar: 'ابحث في الأسئلة الشائعة (مثال: طيران، وكلاء، إلغاء، تأشيرة)...', en: 'Search FAQ (e.g., flights, agents, cancellation, visa)...' })"
            :placeholder="langStore.t({ ar: 'ابحث في الأسئلة الشائعة (مثال: طيران، وكلاء، إلغاء، تأشيرة)...', en: 'Search FAQ (e.g., flights, agents, cancellation, visa)...' })"
          />
        </div>

        <!-- Loading / Error -->
        <div v-if="faqStore.loading && !faqStore.loaded" class="mt-6 py-10 text-center text-sm text-slate-500">
          {{ langStore.t({ ar: 'جاري تحميل الأسئلة الشائعة...', en: 'Loading FAQs...' }) }}
        </div>
        <div v-else-if="faqStore.error" role="alert" class="mt-6 rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center justify-between gap-3 text-sm text-red-700 font-bold">
          <span>{{ faqStore.error }}</span>
          <button type="button" @click="faqStore.fetchFaqs()" class="btn-secondary btn-sm shrink-0">{{ langStore.t({ ar: 'إعادة المحاولة', en: 'Retry' }) }}</button>
        </div>

        <!-- Accordion List -->
        <ul v-else class="mt-6 border-t border-slate-200">
          <li
            v-for="(faq, index) in filteredFaqs"
            :key="faq.id ?? index"
            v-reveal="index % 3"
            class="border-b border-slate-200"
          >
            <h2>
              <button
                :id="'faq-q-' + (faq.id ?? index)"
                type="button"
                @click="toggleFaq(faq.id ?? index)"
                :aria-expanded="activeFaqKey === (faq.id ?? index) ? 'true' : 'false'"
                :aria-controls="'faq-a-' + (faq.id ?? index)"
                class="group w-full py-5 text-start flex items-start justify-between gap-4 transition-colors"
              >
                <span class="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3 min-w-0">
                  <span class="shrink-0 self-start px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold mt-0.5">
                    {{ langStore.t(faq.category) }}
                  </span>
                  <span class="text-base sm:text-[17px] font-bold leading-snug transition-colors" :class="activeFaqKey === (faq.id ?? index) ? 'text-amber-700' : 'text-slate-900 group-hover:text-amber-700'">{{ langStore.t(faq.question) }}</span>
                </span>
                <span
                  class="h-8 w-8 shrink-0 rounded-full flex items-center justify-center transition-all duration-300"
                  :class="activeFaqKey === (faq.id ?? index) ? 'bg-amber-400 text-slate-900 rotate-180' : 'bg-slate-100 text-slate-500 group-hover:bg-amber-50 group-hover:text-amber-600'"
                >
                  <AppIcon name="chevron-down" :size="17" />
                </span>
              </button>
            </h2>

            <div
              v-show="activeFaqKey === (faq.id ?? index)"
              :id="'faq-a-' + (faq.id ?? index)"
              role="region"
              :aria-labelledby="'faq-q-' + (faq.id ?? index)"
              class="pb-6 text-[15px] sm:text-base text-slate-600 leading-[1.85] max-w-3xl"
            >
              {{ langStore.t(faq.answer) }}
            </div>
          </li>
        </ul>
      </div>

      <!-- Help Strip -->
      <aside class="lg:col-span-4 2xl:col-span-5">
        <div v-reveal class="aurora lg:sticky lg:top-28 rounded-3xl bg-amber-50 border border-amber-100 p-7 sm:p-8 2xl:max-w-md" style="--aurora-opacity: 0.4">
          <span class="h-11 w-11 rounded-xl bg-white border border-amber-100 text-amber-600 flex items-center justify-center">
            <AppIcon name="question" :size="21" />
          </span>
          <h3 class="mt-5 text-lg sm:text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'هل لديك سؤال آخر لم تجد إجابته هنا؟', en: 'Have another question not covered here?' }) }}</h3>
          <p class="mt-2 text-[15px] text-slate-600 leading-relaxed">{{ langStore.t({ ar: 'مستشارونا جاهزون للإجابة عليك فوراً عبر الهاتف أو الواتساب.', en: 'Our travel team is ready to assist you right away via hotline or WhatsApp.' }) }}</p>
          <router-link to="/contact" class="btn-primary mt-6">
            {{ langStore.t({ ar: 'تواصل معنا الآن', en: 'Contact Us Now' }) }}
            <AppIcon name="arrow" :size="17" flip />
          </router-link>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import PageHero from '../components/ui/PageHero.vue'
import { ref, computed, watch, onMounted } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useFaqStore } from '../stores/faqStore'
import { setJsonLd } from '../utils/seoHead'

const langStore = useLanguageStore()
const faqStore = useFaqStore()

// Catalog data comes from the API
onMounted(() => {
  if (!faqStore.loaded) faqStore.fetchFaqs()
})

watch([() => faqStore.faqs, () => langStore.currentLang], ([faqs]) => {
  if (!Array.isArray(faqs) || !faqs.length) return
  setJsonLd('page-schema', {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: langStore.t(f.question),
      acceptedAnswer: {
        '@type': 'Answer',
        text: langStore.t(f.answer)
      }
    }))
  })
}, { immediate: true })
const activeFaqKey = ref(null)
const searchQuery = ref('')

const toggleFaq = (key) => {
  activeFaqKey.value = activeFaqKey.value === key ? null : key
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
