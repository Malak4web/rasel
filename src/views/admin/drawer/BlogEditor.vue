<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-21" class="block font-bold text-slate-700 mb-1">عنوان المقال السياحي *</label>
      <input id="admin-dashboard-field-21" v-model="drawerData.titleAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مثال: الدليل الشامل لقضاء عطلة ساحرة في المالديف" />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-22" class="block font-bold text-slate-700 mb-1">التصنيف</label>
        <input id="admin-dashboard-field-22" v-model="drawerData.category" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="نصائح سفر / أدلة وجهات" />
      </div>
      <div>
        <label for="admin-dashboard-field-23" class="block font-bold text-slate-700 mb-1">وقت القراءة</label>
        <input id="admin-dashboard-field-23" v-model="drawerData.readTime" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="4 دقائق" />
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-24" class="block font-bold text-slate-700 mb-1">رابط صورة الغلاف (URL)</label>
      <input id="admin-dashboard-field-24" v-model="drawerData.coverImage" type="url" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px]" />
    </div>

    <div>
      <label for="admin-dashboard-field-25" class="block font-bold text-slate-700 mb-1">مقدمة / مقتطف المقال</label>
      <textarea id="admin-dashboard-field-25" v-model="drawerData.excerpt" rows="2" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" placeholder="نبذة تمهيدية للمقال..."></textarea>
    </div>

    <div>
      <label for="admin-dashboard-field-26" class="block font-bold text-slate-700 mb-1">نص المقال الكامل</label>
      <textarea id="admin-dashboard-field-26" v-model="drawerData.content" rows="6" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" placeholder="تفاصيل المقال السياحي والمعلومات القيمة..."></textarea>
    </div>
    <details class="rounded-2xl border border-slate-200 bg-slate-50/60 p-3" :open="drawerMode === 'add'">
      <summary class="cursor-pointer font-bold text-slate-700 text-xs">النسخة الإنجليزية (English)</summary>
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

const { drawerMode, drawerData } = useAdmin()
</script>
