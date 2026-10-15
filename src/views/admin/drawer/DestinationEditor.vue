<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-8" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'اسم الوجهة بالعربية *', en: 'Destination name (Arabic) *' }) }}</label>
      <input id="admin-dashboard-field-8" v-model="drawerData.nameAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:bg-white focus:border-amber-400" :placeholder="langStore.t({ ar: 'مثال: شرم الشيخ', en: 'e.g. Sharm El Sheikh' })" />
    </div>

    <div>
      <label for="admin-dashboard-field-9" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'اسم الوجهة بالإنجليزية', en: 'Destination name (English)' }) }}</label>
      <input id="admin-dashboard-field-9" v-model="drawerData.nameEn" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:bg-white focus:border-amber-400" placeholder="e.g. Sharm El Sheikh" />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-10" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الدولة بالعربية *', en: 'Country (Arabic) *' }) }}</label>
        <input id="admin-dashboard-field-10" v-model="drawerData.countryAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:bg-white focus:border-amber-400" :placeholder="langStore.t({ ar: 'مصر', en: 'Egypt' })" />
      </div>
      <div>
        <label for="admin-dashboard-field-11" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الدولة بالإنجليزية', en: 'Country (English)' }) }}</label>
        <input id="admin-dashboard-field-11" v-model="drawerData.countryEn" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:bg-white focus:border-amber-400" placeholder="Egypt" />
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-12" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'رابط صورة الوجهة (URL) عالية الدقة', en: 'High-resolution destination image URL' }) }}</label>
      <input id="admin-dashboard-field-12" v-model="drawerData.image" type="url" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px]" placeholder="https://images.unsplash.com/..." />
    </div>

    <!-- Live Image Preview -->
    <div v-if="drawerData.image" class="rounded-2xl overflow-hidden border border-slate-200 h-40 relative shadow-inner">
      <img :src="drawerData.image" alt="Preview" class="w-full h-full object-cover" />
      <span class="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-slate-950/80 text-amber-300 text-[10px] font-bold">{{ langStore.t({ ar: 'معاينة فورية للصورة ✨', en: 'Live image preview ✨' }) }}</span>
    </div>

    <div>
      <label for="admin-dashboard-field-13" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'وصف مختصر للوجهة', en: 'Short destination description' }) }}</label>
      <textarea id="admin-dashboard-field-13" v-model="drawerData.descriptionAr" rows="3" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'شواطئ ساحرة، رحلات سفاري، وأفخم المنتجعات...', en: 'Stunning beaches, safari trips and top luxury resorts...' })"></textarea>
    </div>

    <div class="flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200">
      <input type="checkbox" id="popularDest" v-model="drawerData.popular" class="w-4 h-4 text-amber-500 rounded accent-amber-500 cursor-pointer" />
      <label for="popularDest" class="text-xs font-bold text-amber-900 cursor-pointer">{{ langStore.t({ ar: 'تمييز كـ "وجهة شائعة ومطلوبة 🔥" في الصفحة الرئيسية', en: 'Feature as a "Popular destination 🔥" on the home page' }) }}</label>
    </div>
    <details class="rounded-2xl border border-slate-200 bg-slate-50/60 p-3" :open="drawerMode === 'add'">
      <summary class="cursor-pointer font-bold text-slate-700 text-xs">{{ langStore.t({ ar: 'النسخة الإنجليزية (English)', en: 'English version' }) }}</summary>
      <div class="space-y-3 pt-3" dir="ltr">
        <label class="block text-xs font-bold text-slate-600">Description<textarea v-model="drawerData.en.description" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
      </div>
    </details>
  </div>
</template>

<script setup>
// Drawer editor "destination" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, drawerMode, drawerData } = useAdmin()
</script>
