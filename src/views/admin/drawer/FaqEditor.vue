<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-31" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'التصنيف', en: 'Category' }) }}</label>
      <input id="admin-dashboard-field-31" v-model="drawerData.category" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'الحجوزات والدفع / التأشيرات', en: 'Bookings & payment / Visas' })" />
    </div>

    <div>
      <label for="admin-dashboard-field-32" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'نص السؤال *', en: 'Question *' }) }}</label>
      <input id="admin-dashboard-field-32" v-model="drawerData.question" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'مثال: كيف يمكنني دفع قيمة البرنامج السياحي؟', en: 'e.g. How can I pay for the travel package?' })" />
    </div>

    <div>
      <label for="admin-dashboard-field-33" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'نص الإجابة التفصيلية *', en: 'Detailed answer *' }) }}</label>
      <textarea id="admin-dashboard-field-33" v-model="drawerData.answer" rows="4" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'نوفر الدفع الفوري الآمن عبر بطاقات K-Net والفيزا والماستركارد...', en: 'We offer instant secure payment via K-Net, Visa and Mastercard...' })"></textarea>
    </div>
    <details class="rounded-2xl border border-slate-200 bg-slate-50/60 p-3" :open="drawerMode === 'add'">
      <summary class="cursor-pointer font-bold text-slate-700 text-xs">{{ langStore.t({ ar: 'النسخة الإنجليزية (English)', en: 'English version' }) }}</summary>
      <div class="space-y-3 pt-3" dir="ltr">
        <label class="block text-xs font-bold text-slate-600">Category<input v-model="drawerData.en.category" type="text" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300" /></label>
        <label class="block text-xs font-bold text-slate-600">Question<input v-model="drawerData.en.question" type="text" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300" /></label>
        <label class="block text-xs font-bold text-slate-600">Answer<textarea v-model="drawerData.en.answer" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
      </div>
    </details>
  </div>
</template>

<script setup>
// Drawer editor "faq" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, drawerMode, drawerData } = useAdmin()
</script>
