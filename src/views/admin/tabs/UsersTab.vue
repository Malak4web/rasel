<template>
  <section class="space-y-8 animate-fadeIn">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <div>
        <h2 class="text-lg font-bold text-slate-900">إدارة المستخدمين وفصل الصلاحيات (RBAC System)</h2>
        <p class="text-xs text-slate-500">إضافة مدراء وموظفين وتحديد صلاحيات كل دور بدقة متناهية</p>
      </div>

      <button
        @click="openUserDrawer()"
        class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
      >
        <span>➕ إضافة مستخدم إداري جديد</span>
      </button>
    </div>

    <!-- Roles Info Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
      <div
        v-for="role in Object.values(authStore.ROLES)"
        :key="role.id"
        class="p-4 rounded-2xl bg-white border border-slate-200 space-y-1.5 shadow-sm"
      >
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold" :class="role.badgeClass">
          {{ role.nameAr.split(' ')[0] }}
        </span>
        <h4 class="text-xs font-black text-slate-900">{{ role.nameAr }}</h4>
        <p class="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">{{ role.description }}</p>
      </div>
    </div>

    <!-- Users Table -->
    <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
      <h3 class="font-bold text-slate-900 text-base">سجل المستخدمين والمشرفين</h3>

      <div class="overflow-x-auto">
        <table class="w-full text-right text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
            <tr>
              <th class="p-4">المستخدم</th>
              <th class="p-4">البريد الإلكتروني</th>
              <th class="p-4">الهاتف</th>
              <th class="p-4">الدور / الصلاحية</th>
              <th class="p-4">الحالة</th>
              <th class="p-4 text-center">إجراءات</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="u in authStore.users" :key="u.id" class="hover:bg-slate-50/80">
              <td class="p-4">
                <div class="flex items-center gap-3">
                  <img :src="u.avatar" alt="Avatar" class="w-9 h-9 rounded-xl object-cover border border-amber-400/40" />
                  <div>
                    <div class="font-bold text-slate-900">{{ u.name }}</div>
                    <div class="text-[10px] text-slate-400 font-mono">{{ u.id }}</div>
                  </div>
                </div>
              </td>
              <td class="p-4 font-mono text-slate-700">{{ u.email }}</td>
              <td class="p-4 text-slate-600" dir="ltr">{{ u.phone }}</td>
              <td class="p-4">
                <span class="px-2.5 py-1 rounded-full text-[10px] font-bold" :class="authStore.ROLES[u.role]?.badgeClass">
                  {{ authStore.ROLES[u.role]?.nameAr }}
                </span>
              </td>
              <td class="p-4">
                <span
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                  :class="u.active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'"
                >
                  {{ u.active ? 'مفعل' : 'معطل' }}
                </span>
              </td>
              <td class="p-4 text-center">
                <div class="flex items-center justify-center gap-1.5">
                  <button
                    @click="openUserDrawer(u)"
                    :aria-label="`تعديل ${u.name}`"
                    class="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] font-bold"
                  >
                    تعديل ✏️
                  </button>
                  <button
                    @click="toggleUserActiveWithFeedback(u)"
                    class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold"
                  >
                    {{ u.active ? 'تعطيل' : 'تفعيل' }}
                  </button>
                  <button
                    v-if="u.id !== authStore.currentUser?.id"
                    @click="triggerDeleteConfirm('حذف المستخدم الإداري', `هل أنت متأكد من حذف حساب (${u.name})؟`, () => deleteUserWithFeedback(u))"
                    class="p-1 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "users" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { authStore, triggerDeleteConfirm, toggleUserActiveWithFeedback, deleteUserWithFeedback, openUserDrawer } = useAdmin()
</script>
