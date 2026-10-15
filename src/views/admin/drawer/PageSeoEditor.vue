<template>
  <div class="space-y-4">
    <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
      <span class="text-[13px] text-slate-600">{{ langStore.t({ ar: 'الصفحة:', en: 'Page:' }) }} <strong class="text-slate-900">{{ drawerData.name }}</strong> ({{ drawerData.path }})</span>
    </div>

    <div>
      <label for="admin-dashboard-field-66" class="field-label">{{ langStore.t({ ar: 'عنوان الميتا في نتائج البحث (Meta Title) *', en: 'Meta title (search results) *' }) }}</label>
      <input id="admin-dashboard-field-66" v-model="drawerData.title" type="text" class="field" />
    </div>

    <div>
      <label for="admin-dashboard-field-67" class="field-label">{{ langStore.t({ ar: 'وصف الميتا لمحركات البحث (Meta Description) *', en: 'Meta description (search engines) *' }) }}</label>
      <textarea id="admin-dashboard-field-67" v-model="drawerData.description" rows="3" class="field"></textarea>
    </div>

    <div>
      <label for="admin-dashboard-field-68" class="field-label">{{ langStore.t({ ar: 'الكلمات المفتاحية (Meta Keywords)', en: 'Meta keywords' }) }}</label>
      <input id="admin-dashboard-field-68" v-model="drawerData.keywords" type="text" class="field" />
    </div>
  </div>
</template>

<script setup>
// Drawer editor "pageSeo" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, drawerData } = useAdmin()
</script>
