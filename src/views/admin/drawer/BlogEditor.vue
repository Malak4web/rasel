<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-21" class="field-label">{{ langStore.t({ ar: 'عنوان المقال السياحي *', en: 'Article title *' }) }}</label>
      <input id="admin-dashboard-field-21" v-model="drawerData.titleAr" type="text" class="field" :placeholder="langStore.t({ ar: 'مثال: الدليل الشامل لقضاء عطلة ساحرة في المالديف', en: 'e.g. The complete guide to a dream holiday in the Maldives' })" />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-22" class="field-label">{{ langStore.t({ ar: 'التصنيف', en: 'Category' }) }}</label>
        <input id="admin-dashboard-field-22" v-model="drawerData.category" type="text" class="field" :placeholder="langStore.t({ ar: 'نصائح سفر / أدلة وجهات', en: 'Travel tips / Destination guides' })" />
      </div>
      <div>
        <label for="admin-dashboard-field-23" class="field-label">{{ langStore.t({ ar: 'وقت القراءة', en: 'Reading time' }) }}</label>
        <input id="admin-dashboard-field-23" v-model="drawerData.readTime" type="text" class="field" :placeholder="langStore.t({ ar: '4 دقائق', en: '4 min' })" />
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-24" class="field-label">{{ langStore.t({ ar: 'رابط صورة الغلاف (URL)', en: 'Cover image URL' }) }}</label>
      <input id="admin-dashboard-field-24" v-model="drawerData.coverImage" type="url" class="field font-mono text-[13px]" />
    </div>

    <div>
      <label for="admin-dashboard-field-25" class="field-label">{{ langStore.t({ ar: 'مقدمة / مقتطف المقال', en: 'Intro / excerpt' }) }}</label>
      <textarea id="admin-dashboard-field-25" v-model="drawerData.excerpt" rows="2" class="field" :placeholder="langStore.t({ ar: 'نبذة تمهيدية للمقال...', en: 'A short introduction to the article...' })"></textarea>
    </div>

    <div>
      <label for="admin-dashboard-field-26" class="field-label">{{ langStore.t({ ar: 'نص المقال الكامل', en: 'Full article text' }) }}</label>
      <textarea id="admin-dashboard-field-26" v-model="drawerData.content" rows="6" class="field" :placeholder="langStore.t({ ar: 'تفاصيل المقال السياحي والمعلومات القيمة...', en: 'Article details and useful travel information...' })"></textarea>
    </div>
    <details class="rounded-xl border border-slate-200 bg-slate-50 p-4" :open="drawerMode === 'add'">
      <summary class="cursor-pointer text-[13px] font-bold text-slate-800">{{ langStore.t({ ar: 'النسخة الإنجليزية (English)', en: 'English version' }) }}</summary>
      <div class="space-y-3 pt-3" dir="ltr">
        <label class="block text-[13px] font-bold text-slate-700">Title<input v-model="drawerData.en.title" type="text" class="field mt-1.5" /></label>
        <label class="block text-[13px] font-bold text-slate-700">Category<input v-model="drawerData.en.category" type="text" class="field mt-1.5" /></label>
        <label class="block text-[13px] font-bold text-slate-700">Summary<textarea v-model="drawerData.en.excerpt" rows="3" class="field mt-1.5"></textarea></label>
        <label class="block text-[13px] font-bold text-slate-700">Content (HTML)<textarea v-model="drawerData.en.content" rows="3" class="field mt-1.5"></textarea></label>
      </div>
    </details>
  </div>
</template>

<script setup>
// Drawer editor "blog" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, drawerMode, drawerData } = useAdmin()
</script>
