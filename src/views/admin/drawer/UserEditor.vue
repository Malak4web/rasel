<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-62" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الاسم الكامل *', en: 'Full name *' }) }}</label>
      <input id="admin-dashboard-field-62" v-model="drawerData.name" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'مثال: د. عبدالرحمن الصباح', en: 'e.g. Dr. Abdulrahman Al-Sabah' })" />
    </div>

    <div>
      <label for="admin-dashboard-field-63" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'البريد الإلكتروني *', en: 'Email *' }) }}</label>
      <input id="admin-dashboard-field-63" v-model="drawerData.email" type="email" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" placeholder="user@raseeltravels.com.kw" />
    </div>

    <div>
      <label for="admin-dashboard-field-64" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'رقم الهاتف', en: 'Phone number' }) }}</label>
      <input id="admin-dashboard-field-64" v-model="drawerData.phone" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="+965 ..." />
    </div>

    <div>
      <label for="user-drawer-password" class="block font-bold text-slate-700 mb-1">
        {{ drawerMode === 'edit' ? langStore.t({ ar: 'كلمة مرور جديدة (اتركها فارغة للإبقاء على الحالية)', en: 'New password (leave blank to keep the current one)' }) : langStore.t({ ar: 'كلمة المرور *', en: 'Password *' }) }}
      </label>
      <input id="user-drawer-password" v-model="drawerData.password" type="password" autocomplete="new-password" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
    </div>

    <div>
      <label for="admin-dashboard-field-65" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الدور والصلاحية *', en: 'Role & permissions *' }) }}</label>
      <select id="admin-dashboard-field-65" v-model="drawerData.role" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold">
        <option v-for="r in Object.values(authStore.ROLES)" :key="r.id" :value="r.id">
          {{ langStore.t({ ar: r.nameAr, en: r.nameEn }) }}
        </option>
      </select>
    </div>
  </div>
</template>

<script setup>
// Drawer editor "user" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, authStore, drawerMode, drawerData } = useAdmin()
</script>
