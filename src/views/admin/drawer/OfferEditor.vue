<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-14" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'عنوان العرض الترويجي *', en: 'Promotion title *' }) }}</label>
      <input id="admin-dashboard-field-14" v-model="drawerData.titleAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'مثال: عرض عطلة نهاية الأسبوع في إسطنبول', en: 'e.g. Istanbul weekend getaway deal' })" />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-15" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'السعر المخفض (د.ك) *', en: 'Discounted price (KWD) *' }) }}</label>
        <input id="admin-dashboard-field-15" v-model.number="drawerData.dealPriceKWD" type="number" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
      </div>
      <div>
        <label for="admin-dashboard-field-16" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'السعر الأصلي (د.ك)', en: 'Original price (KWD)' }) }}</label>
        <input id="admin-dashboard-field-16" v-model.number="drawerData.originalPriceKWD" type="number" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
      </div>
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-17" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'نسبة الخصم %', en: 'Discount %' }) }}</label>
        <input id="admin-dashboard-field-17" v-model.number="drawerData.discountPercent" type="number" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
      </div>
      <div>
        <label for="admin-dashboard-field-18" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'شارة العرض', en: 'Offer badge' }) }}</label>
        <input id="admin-dashboard-field-18" v-model="drawerData.badge" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'خصم خاص / موسمي', en: 'Special discount / Seasonal' })" />
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-19" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'رابط صورة العرض (URL)', en: 'Offer image URL' }) }}</label>
      <input id="admin-dashboard-field-19" v-model="drawerData.image" type="url" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px]" />
    </div>

    <div v-if="drawerData.image" class="rounded-2xl overflow-hidden border border-slate-200 h-36 relative shadow-inner">
      <img :src="drawerData.image" alt="Preview" class="w-full h-full object-cover" />
    </div>

    <div>
      <label for="admin-dashboard-field-20" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'تفاصيل ومميزات العرض', en: 'Offer details & highlights' }) }}</label>
      <textarea id="admin-dashboard-field-20" v-model="drawerData.descriptionAr" rows="2" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'يشمل إقامة 5 نجوم، استقبال VIP، رحلة بحرية مجانية...', en: 'Includes a 5-star stay, VIP reception, a free cruise...' })"></textarea>
    </div>
    <details class="rounded-2xl border border-slate-200 bg-slate-50/60 p-3" :open="drawerMode === 'add'">
      <summary class="cursor-pointer font-bold text-slate-700 text-xs">{{ langStore.t({ ar: 'النسخة الإنجليزية (English)', en: 'English version' }) }}</summary>
      <div class="space-y-3 pt-3" dir="ltr">
        <label class="block text-xs font-bold text-slate-600">Title<input v-model="drawerData.en.title" type="text" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300" /></label>
        <label class="block text-xs font-bold text-slate-600">Badge<input v-model="drawerData.en.badge" type="text" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300" /></label>
        <label class="block text-xs font-bold text-slate-600">Description<textarea v-model="drawerData.en.description" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
      </div>
    </details>
  </div>
</template>

<script setup>
// Drawer editor "offer" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, drawerMode, drawerData } = useAdmin()
</script>
