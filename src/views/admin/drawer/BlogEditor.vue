<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-21" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'عنوان المقال السياحي *', en: 'Article title *' }) }}</label>
      <input id="admin-dashboard-field-21" v-model="drawerData.titleAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'مثال: الدليل الشامل لقضاء عطلة ساحرة في المالديف', en: 'e.g. The complete guide to a dream holiday in the Maldives' })" />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-22" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'التصنيف', en: 'Category' }) }}</label>
        <input id="admin-dashboard-field-22" v-model="drawerData.category" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'نصائح سفر / أدلة وجهات', en: 'Travel tips / Destination guides' })" />
      </div>
      <div>
        <label for="admin-dashboard-field-23" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'وقت القراءة', en: 'Reading time' }) }}</label>
        <input id="admin-dashboard-field-23" v-model="drawerData.readTime" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: '4 دقائق', en: '4 min' })" />
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-24" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'رابط صورة الغلاف (URL)', en: 'Cover image URL' }) }}</label>
      <input id="admin-dashboard-field-24" v-model="drawerData.coverImage" type="url" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px]" />
    </div>

    <div>
      <label for="admin-dashboard-field-25" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'مقدمة / مقتطف المقال', en: 'Intro / excerpt' }) }}</label>
      <textarea id="admin-dashboard-field-25" v-model="drawerData.excerpt" rows="2" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'نبذة تمهيدية للمقال...', en: 'A short introduction to the article...' })"></textarea>
    </div>

    <div>
      <label for="admin-dashboard-field-26" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'نص المقال الكامل', en: 'Full article text' }) }}</label>
      <textarea id="admin-dashboard-field-26" v-model="drawerData.content" rows="6" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'تفاصيل المقال السياحي والمعلومات القيمة...', en: 'Article details and useful travel information...' })"></textarea>
    </div>
    <details class="rounded-2xl border border-slate-200 bg-slate-50/60 p-3" :open="drawerMode === 'add'">
      <summary class="cursor-pointer font-bold text-slate-700 text-xs">{{ langStore.t({ ar: 'النسخة الإنجليزية (English)', en: 'English version' }) }}</summary>
      <div class="space-y-3 pt-3" dir="ltr">
        <label class="block text-xs font-bold text-slate-600">Title<input v-model="drawerData.en.title" type="text" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300" /></label>
        <label class="block text-xs font-bold text-slate-600">Category<input v-model="drawerData.en.category" type="text" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300" /></label>
        <label class="block text-xs font-bold text-slate-600">Summary<textarea v-model="drawerData.en.excerpt" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
        <label class="block text-xs font-bold text-slate-600">Content (HTML)<textarea v-model="drawerData.en.content" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
      </div>
    </details>
  </div>
</template>

<script setup>
// Drawer editor "blog" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, drawerMode, drawerData } = useAdmin()
</script>
