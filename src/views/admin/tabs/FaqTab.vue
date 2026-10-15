<template>
  <section class="space-y-6 animate-fadeIn">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <div>
        <h2 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'إدارة الأسئلة الشائعة (FAQ)', en: 'Frequently asked questions (FAQ)' }) }}</h2>
        <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'إضافة وتعديل إجابات أسئلة المسافرين الشائعة', en: 'Add and edit answers to travelers\' common questions' }) }}</p>
      </div>

      <button
        @click="openFaqDrawer()"
        class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
      >
        <span>{{ langStore.t({ ar: '➕ إضافة سؤال وجواب جديد', en: '➕ Add new Q&A' }) }}</span>
      </button>
    </div>

    <div class="space-y-4">
      <div
        v-for="faq in faqStore.faqs"
        :key="faq.id"
        class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="space-y-1 flex-1">
            <span class="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-bold">
              {{ langStore.t(faq.category) }}
            </span>
            <h3 class="font-black text-slate-900 text-sm">{{ langStore.t(faq.question) }}</h3>
          </div>

          <div class="flex items-center gap-2">
            <button
              @click="openFaqDrawer(faq)"
              class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
            >
              {{ langStore.t({ ar: 'تعديل ✏️', en: 'Edit ✏️' }) }}
            </button>
            <button
              @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف السؤال', en: 'Delete question' }), langStore.t({ ar: `هل أنت متأكد من حذف هذا السؤال؟`, en: `Are you sure you want to delete this question?` }), () => faqStore.deleteFaq(faq.id))"
              class="px-2 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200"
            >
              🗑️
            </button>
          </div>
        </div>

        <p class="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
          {{ langStore.t(faq.answer) }}
        </p>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "faq" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, faqStore, triggerDeleteConfirm, openFaqDrawer } = useAdmin()
</script>
