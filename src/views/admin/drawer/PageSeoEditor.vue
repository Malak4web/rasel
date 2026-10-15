<template>
  <div class="space-y-4">
    <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
      <span class="text-xs font-bold text-amber-900">{{ langStore.t({ ar: 'الصفحة:', en: 'Page:' }) }} <strong>{{ drawerData.name }}</strong> ({{ drawerData.path }})</span>
    </div>

    <div>
      <label for="admin-dashboard-field-66" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'عنوان الميتا في نتائج البحث (Meta Title) *', en: 'Meta title (search results) *' }) }}</label>
      <input id="admin-dashboard-field-66" v-model="drawerData.title" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
    </div>

    <div>
      <label for="admin-dashboard-field-67" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'وصف الميتا لمحركات البحث (Meta Description) *', en: 'Meta description (search engines) *' }) }}</label>
      <textarea id="admin-dashboard-field-67" v-model="drawerData.description" rows="3" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300"></textarea>
    </div>

    <div>
      <label for="admin-dashboard-field-68" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الكلمات المفتاحية (Meta Keywords)', en: 'Meta keywords' }) }}</label>
      <input id="admin-dashboard-field-68" v-model="drawerData.keywords" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
    </div>
  </div>
</template>

<script setup>
// Drawer editor "pageSeo" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, drawerData } = useAdmin()
</script>
