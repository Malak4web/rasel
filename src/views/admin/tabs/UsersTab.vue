<template>
  <section class="space-y-5 animate-fadeIn">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'إدارة المستخدمين وفصل الصلاحيات (RBAC System)', en: 'User management & role separation (RBAC)' }) }}</h2>
        <p class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'إضافة مدراء وموظفين وتحديد صلاحيات كل دور بدقة متناهية', en: 'Add managers and staff and define the exact permissions of each role' }) }}</p>
      </div>

      <button
        @click="openUserDrawer()"
        class="btn-primary btn-sm shrink-0"
      >
        <AppIcon name="plus" :size="16" />
        <span>{{ langStore.t({ ar: 'إضافة مستخدم إداري جديد', en: 'Add new admin user' }) }}</span>
      </button>
    </div>

    <!-- Roles reference -->
    <ul class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200">
      <li
        v-for="role in Object.values(authStore.ROLES)"
        :key="role.id"
        class="bg-white px-4 py-3.5 space-y-1.5"
      >
        <div class="flex items-center gap-2">
          <span class="rounded-full px-2.5 py-0.5 text-xs font-bold" :class="role.badgeClass">
            {{ langStore.t({ ar: role.nameAr, en: role.nameEn }).split(' ')[0] }}
          </span>
          <h4 class="text-sm font-bold text-slate-900 truncate">{{ langStore.t({ ar: role.nameAr, en: role.nameEn }) }}</h4>
        </div>
        <p class="text-[13px] text-slate-500 line-clamp-2 leading-relaxed">{{ role.description }}</p>
      </li>
    </ul>

    <!-- Users Table -->
    <div class="surface overflow-hidden">
      <h3 class="px-4 py-3.5 text-base font-extrabold text-slate-900 border-b border-slate-200">{{ langStore.t({ ar: 'سجل المستخدمين والمشرفين', en: 'Users & administrators' }) }}</h3>

      <div class="overflow-x-auto">
        <table class="w-full text-start text-sm">
          <thead class="bg-slate-50 text-[13px] text-slate-500">
            <tr class="border-b border-slate-200">
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'المستخدم', en: 'User' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'البريد الإلكتروني', en: 'Email' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الهاتف', en: 'Phone' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الدور / الصلاحية', en: 'Role / permission' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الحالة', en: 'Status' }) }}</th>
              <th class="px-4 py-3 text-end font-bold">{{ langStore.t({ ar: 'إجراءات', en: 'Actions' }) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in authStore.users" :key="u.id" class="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50">
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <img :src="u.avatar" alt="Avatar" class="h-9 w-9 shrink-0 rounded-full object-cover border border-slate-200 bg-slate-100" />
                  <div>
                    <div class="font-bold text-slate-900">{{ u.name }}</div>
                    <div class="font-mono text-xs text-slate-400">{{ u.id }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 text-slate-700">{{ u.email }}</td>
              <td class="px-4 py-3 text-slate-600 whitespace-nowrap" dir="ltr">{{ u.phone }}</td>
              <td class="px-4 py-3">
                <span class="rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap" :class="authStore.ROLES[u.role]?.badgeClass">
                  {{ langStore.t({ ar: authStore.ROLES[u.role]?.nameAr, en: authStore.ROLES[u.role]?.nameEn }) }}
                </span>
              </td>
              <td class="px-4 py-3">
                <span
                  class="rounded-full px-2.5 py-0.5 text-xs font-bold"
                  :class="u.active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'"
                >
                  {{ u.active ? langStore.t({ ar: 'مفعل', en: 'Active' }) : langStore.t({ ar: 'معطل', en: 'Disabled' }) }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-end gap-1">
                  <button
                    :aria-label="langStore.t({ ar: `تعديل ${u.name}`, en: `Edit ${u.name}` })"
                    :title="langStore.t({ ar: 'تعديل', en: 'Edit' })"
                    @click="openUserDrawer(u)"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    <AppIcon name="edit" :size="16" />
                  </button>
                  <button
                    v-if="u.id !== authStore.currentUser?.id"
                    @click="toggleUserActiveWithFeedback(u)"
                    class="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
                  >
                    {{ u.active ? langStore.t({ ar: 'تعطيل', en: 'Disable' }) : langStore.t({ ar: 'تفعيل', en: 'Enable' }) }}
                  </button>
                  <button
                    v-if="u.id !== authStore.currentUser?.id"
                    :aria-label="langStore.t({ ar: 'حذف المستخدم الإداري', en: 'Delete admin user' })"
                    :title="langStore.t({ ar: 'حذف المستخدم الإداري', en: 'Delete admin user' })"
                    @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف المستخدم الإداري', en: 'Delete admin user' }), langStore.t({ ar: `هل أنت متأكد من حذف حساب (${u.name})؟`, en: `Are you sure you want to delete the account (${u.name})?` }), () => deleteUserWithFeedback(u))"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <AppIcon name="trash" :size="16" />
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

const { langStore, authStore, triggerDeleteConfirm, toggleUserActiveWithFeedback, deleteUserWithFeedback, openUserDrawer } = useAdmin()
</script>
