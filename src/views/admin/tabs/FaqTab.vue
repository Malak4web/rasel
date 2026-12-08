<template>
  <section class="space-y-5 animate-fadeIn">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'إدارة الأسئلة الشائعة (FAQ)', en: 'Frequently asked questions (FAQ)' }) }}</h2>
        <p class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'إضافة وتعديل إجابات أسئلة المسافرين الشائعة', en: 'Add and edit answers to travelers\' common questions' }) }}</p>
      </div>

      <button
        @click="openFaqDrawer()"
        class="btn-primary btn-sm shrink-0"
      >
        <AppIcon name="plus" :size="16" />
        <span>{{ langStore.t({ ar: 'إضافة سؤال وجواب جديد', en: 'Add new Q&A' }) }}</span>
      </button>
    </div>

    <div v-if="faqStore.error" role="alert" class="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center justify-between gap-3 text-sm font-bold text-red-700">
      <span>{{ faqStore.error }}</span>
      <button type="button" @click="faqStore.fetchFaqs({ admin: true })" class="btn-secondary btn-sm shrink-0">{{ langStore.t({ ar: 'إعادة المحاولة', en: 'Retry' }) }}</button>
    </div>
    <div v-else-if="faqStore.loading && !faqStore.loaded" class="surface py-12 text-center text-sm text-slate-500">
      {{ langStore.t({ ar: 'جاري تحميل الأسئلة الشائعة...', en: 'Loading FAQs...' }) }}
    </div>

    <ul v-if="faqStore.faqs.length" class="surface divide-y divide-slate-100 overflow-hidden">
      <li
        v-for="faq in faqStore.faqs"
        :key="faq.id"
        class="flex items-start gap-4 px-4 py-4 sm:px-5 transition-colors hover:bg-slate-50"
      >
        <div class="min-w-0 flex-1 space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full px-2.5 py-0.5 text-xs font-bold bg-amber-50 text-amber-700">
              {{ langStore.t(faq.category) }}
            </span>
            <h3 class="font-bold text-slate-900 text-[15px]">{{ langStore.t(faq.question) }}</h3>
          </div>
          <p class="text-sm text-slate-600 leading-relaxed">
            {{ langStore.t(faq.answer) }}
          </p>
        </div>

        <div class="flex shrink-0 items-center gap-1">
          <button
            :aria-label="langStore.t({ ar: 'تعديل', en: 'Edit' })"
            :title="langStore.t({ ar: 'تعديل', en: 'Edit' })"
            @click="openFaqDrawer(faq)"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <AppIcon name="edit" :size="16" />
          </button>
          <button
            :aria-label="langStore.t({ ar: 'حذف السؤال', en: 'Delete question' })"
            :title="langStore.t({ ar: 'حذف السؤال', en: 'Delete question' })"
            @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف السؤال', en: 'Delete question' }), langStore.t({ ar: `هل أنت متأكد من حذف هذا السؤال؟`, en: `Are you sure you want to delete this question?` }), () => faqStore.deleteFaq(faq.id))"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <AppIcon name="trash" :size="16" />
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup>
// Admin tab "faq" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, faqStore, triggerDeleteConfirm, openFaqDrawer } = useAdmin()
</script>
