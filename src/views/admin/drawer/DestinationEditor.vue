<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-8" class="field-label">{{ langStore.t({ ar: 'اسم الوجهة بالعربية *', en: 'Destination name (Arabic) *' }) }}</label>
      <input id="admin-dashboard-field-8" v-model="drawerData.nameAr" type="text" class="field" :placeholder="langStore.t({ ar: 'مثال: شرم الشيخ', en: 'e.g. Sharm El Sheikh' })" />
    </div>

    <div>
      <label for="admin-dashboard-field-9" class="field-label">{{ langStore.t({ ar: 'اسم الوجهة بالإنجليزية', en: 'Destination name (English)' }) }}</label>
      <input id="admin-dashboard-field-9" v-model="drawerData.nameEn" type="text" class="field" placeholder="e.g. Sharm El Sheikh" />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-10" class="field-label">{{ langStore.t({ ar: 'الدولة بالعربية *', en: 'Country (Arabic) *' }) }}</label>
        <input id="admin-dashboard-field-10" v-model="drawerData.countryAr" type="text" class="field" :placeholder="langStore.t({ ar: 'مصر', en: 'Egypt' })" />
      </div>
      <div>
        <label for="admin-dashboard-field-11" class="field-label">{{ langStore.t({ ar: 'الدولة بالإنجليزية', en: 'Country (English)' }) }}</label>
        <input id="admin-dashboard-field-11" v-model="drawerData.countryEn" type="text" class="field" placeholder="Egypt" />
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-12" class="field-label">{{ langStore.t({ ar: 'رابط صورة الوجهة (URL) عالية الدقة', en: 'High-resolution destination image URL' }) }}</label>
      <input id="admin-dashboard-field-12" v-model="drawerData.image" type="url" class="field font-mono text-[13px]" placeholder="https://images.unsplash.com/..." />
    </div>

    <!-- Live Image Preview -->
    <div v-if="drawerData.image" class="rounded-2xl overflow-hidden border border-slate-200 h-40 relative bg-slate-50">
      <img :src="drawerData.image" alt="Preview" class="w-full h-full object-cover" />
      <span class="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-white/95 text-slate-700 text-[11px] font-bold shadow-card">{{ langStore.t({ ar: 'معاينة فورية للصورة', en: 'Live image preview' }) }}</span>
    </div>

    <div>
      <label for="admin-dashboard-field-13" class="field-label">{{ langStore.t({ ar: 'وصف مختصر للوجهة', en: 'Short destination description' }) }}</label>
      <textarea id="admin-dashboard-field-13" v-model="drawerData.descriptionAr" rows="3" class="field" :placeholder="langStore.t({ ar: 'شواطئ ساحرة، رحلات سفاري، وأفخم المنتجعات...', en: 'Stunning beaches, safari trips and top luxury resorts...' })"></textarea>
    </div>

    <div class="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
      <input type="checkbox" id="popularDest" v-model="drawerData.popular" class="w-4 h-4 text-amber-500 rounded accent-amber-500 cursor-pointer" />
      <label for="popularDest" class="text-[13px] font-bold text-slate-800 cursor-pointer">{{ langStore.t({ ar: 'تمييز كـ "وجهة شائعة ومطلوبة" في الصفحة الرئيسية', en: 'Feature as a "Popular destination" on the home page' }) }}</label>
    </div>
    <details class="rounded-xl border border-slate-200 bg-slate-50 p-4" :open="drawerMode === 'add'">
      <summary class="cursor-pointer text-[13px] font-bold text-slate-800">{{ langStore.t({ ar: 'النسخة الإنجليزية (English)', en: 'English version' }) }}</summary>
      <div class="space-y-3 pt-3" dir="ltr">
        <label class="block text-[13px] font-bold text-slate-700">Description<textarea v-model="drawerData.en.description" rows="3" class="field mt-1.5"></textarea></label>
      </div>
    </details>
  </div>
</template>

<script setup>
// Drawer editor "destination" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, drawerMode, drawerData } = useAdmin()
</script>
