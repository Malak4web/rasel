<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-62" class="block font-bold text-slate-700 mb-1">الاسم الكامل *</label>
      <input id="admin-dashboard-field-62" v-model="drawerData.name" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مثال: د. عبدالرحمن الصباح" />
    </div>

    <div>
      <label for="admin-dashboard-field-63" class="block font-bold text-slate-700 mb-1">البريد الإلكتروني *</label>
      <input id="admin-dashboard-field-63" v-model="drawerData.email" type="email" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" placeholder="user@raseeltravels.com.kw" />
    </div>

    <div>
      <label for="admin-dashboard-field-64" class="block font-bold text-slate-700 mb-1">رقم الهاتف</label>
      <input id="admin-dashboard-field-64" v-model="drawerData.phone" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="+965 ..." />
    </div>

    <div>
      <label for="user-drawer-password" class="block font-bold text-slate-700 mb-1">
        {{ drawerMode === 'edit' ? 'كلمة مرور جديدة (اتركها فارغة للإبقاء على الحالية)' : 'كلمة المرور *' }}
      </label>
      <input id="user-drawer-password" v-model="drawerData.password" type="password" autocomplete="new-password" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
    </div>

    <div>
      <label for="admin-dashboard-field-65" class="block font-bold text-slate-700 mb-1">الدور والصلاحية *</label>
      <select id="admin-dashboard-field-65" v-model="drawerData.role" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold">
        <option v-for="r in Object.values(authStore.ROLES)" :key="r.id" :value="r.id">
          {{ r.nameAr }}
        </option>
      </select>
    </div>
  </div>
</template>

<script setup>
// Drawer editor "user" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { authStore, drawerMode, drawerData } = useAdmin()
</script>
