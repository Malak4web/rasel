<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-62" class="field-label">{{ langStore.t({ ar: 'الاسم الكامل *', en: 'Full name *' }) }}</label>
      <input id="admin-dashboard-field-62" v-model="drawerData.name" type="text" class="field" :placeholder="langStore.t({ ar: 'مثال: د. عبدالرحمن الصباح', en: 'e.g. Dr. Abdulrahman Al-Sabah' })" />
    </div>

    <div>
      <label for="admin-dashboard-field-63" class="field-label">{{ langStore.t({ ar: 'البريد الإلكتروني *', en: 'Email *' }) }}</label>
      <input id="admin-dashboard-field-63" v-model="drawerData.email" type="email" class="field font-mono" placeholder="user@raseeltravels.com.kw" />
    </div>

    <div>
      <label for="admin-dashboard-field-64" class="field-label">{{ langStore.t({ ar: 'رقم الهاتف', en: 'Phone number' }) }}</label>
      <input id="admin-dashboard-field-64" v-model="drawerData.phone" type="text" class="field" placeholder="+965 ..." />
    </div>

    <div>
      <label for="user-drawer-password" class="field-label">
        {{ drawerMode === 'edit' ? langStore.t({ ar: 'كلمة مرور جديدة (اتركها فارغة للإبقاء على الحالية)', en: 'New password (leave blank to keep the current one)' }) : langStore.t({ ar: 'كلمة المرور *', en: 'Password *' }) }}
      </label>
      <input id="user-drawer-password" v-model="drawerData.password" type="password" autocomplete="new-password" dir="ltr" class="field font-mono" />
    </div>

    <div>
      <label for="admin-dashboard-field-65" class="field-label">{{ langStore.t({ ar: 'الدور والصلاحية *', en: 'Role & permissions *' }) }}</label>
      <select v-searchable id="admin-dashboard-field-65" v-model="drawerData.role" class="field font-bold">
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
