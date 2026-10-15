<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-14" class="field-label">{{ langStore.t({ ar: 'عنوان العرض الترويجي *', en: 'Promotion title *' }) }}</label>
      <input id="admin-dashboard-field-14" v-model="drawerData.titleAr" type="text" class="field" :placeholder="langStore.t({ ar: 'مثال: عرض عطلة نهاية الأسبوع في إسطنبول', en: 'e.g. Istanbul weekend getaway deal' })" />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-15" class="field-label">{{ langStore.t({ ar: 'السعر المخفض (د.ك) *', en: 'Discounted price (KWD) *' }) }}</label>
        <input id="admin-dashboard-field-15" v-model.number="drawerData.dealPriceKWD" type="number" class="field font-mono" />
      </div>
      <div>
        <label for="admin-dashboard-field-16" class="field-label">{{ langStore.t({ ar: 'السعر الأصلي (د.ك)', en: 'Original price (KWD)' }) }}</label>
        <input id="admin-dashboard-field-16" v-model.number="drawerData.originalPriceKWD" type="number" class="field font-mono" />
      </div>
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-17" class="field-label">{{ langStore.t({ ar: 'نسبة الخصم %', en: 'Discount %' }) }}</label>
        <input id="admin-dashboard-field-17" v-model.number="drawerData.discountPercent" type="number" class="field font-mono" />
      </div>
      <div>
        <label for="admin-dashboard-field-18" class="field-label">{{ langStore.t({ ar: 'شارة العرض', en: 'Offer badge' }) }}</label>
        <input id="admin-dashboard-field-18" v-model="drawerData.badge" type="text" class="field" :placeholder="langStore.t({ ar: 'خصم خاص / موسمي', en: 'Special discount / Seasonal' })" />
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-19" class="field-label">{{ langStore.t({ ar: 'رابط صورة العرض (URL)', en: 'Offer image URL' }) }}</label>
      <input id="admin-dashboard-field-19" v-model="drawerData.image" type="url" class="field font-mono text-[13px]" />
    </div>

    <div v-if="drawerData.image" class="rounded-2xl overflow-hidden border border-slate-200 h-36 relative bg-slate-50">
      <img :src="drawerData.image" alt="Preview" class="w-full h-full object-cover" />
    </div>

    <div>
      <label for="admin-dashboard-field-20" class="field-label">{{ langStore.t({ ar: 'تفاصيل ومميزات العرض', en: 'Offer details & highlights' }) }}</label>
      <textarea id="admin-dashboard-field-20" v-model="drawerData.descriptionAr" rows="2" class="field" :placeholder="langStore.t({ ar: 'يشمل إقامة 5 نجوم، استقبال VIP، رحلة بحرية مجانية...', en: 'Includes a 5-star stay, VIP reception, a free cruise...' })"></textarea>
    </div>
    <details class="rounded-xl border border-slate-200 bg-slate-50 p-4" :open="drawerMode === 'add'">
      <summary class="cursor-pointer text-[13px] font-bold text-slate-800">{{ langStore.t({ ar: 'النسخة الإنجليزية (English)', en: 'English version' }) }}</summary>
      <div class="space-y-3 pt-3" dir="ltr">
        <label class="block text-[13px] font-bold text-slate-700">Title<input v-model="drawerData.en.title" type="text" class="field mt-1.5" /></label>
        <label class="block text-[13px] font-bold text-slate-700">Badge<input v-model="drawerData.en.badge" type="text" class="field mt-1.5" /></label>
        <label class="block text-[13px] font-bold text-slate-700">Description<textarea v-model="drawerData.en.description" rows="3" class="field mt-1.5"></textarea></label>
      </div>
    </details>
  </div>
</template>

<script setup>
// Drawer editor "offer" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, drawerMode, drawerData } = useAdmin()
</script>
