<template>
  <section class="space-y-6 animate-fadeIn">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <div>
        <h2 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'إدارة كتالوج البرامج والرحلات السياحية', en: 'Tour packages & trips catalog' }) }}</h2>
        <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'إضافة برامج جديدة، تعديل الأسعار، ومزامنة فورية مع الصفحة العامة', en: 'Add new packages, edit prices and sync instantly with the public site' }) }}</p>
      </div>

      <button
        @click="openPackageDrawer()"
        class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
      >
        <span>{{ langStore.t({ ar: '➕ إضافة برنامج سياحي جديد', en: '➕ Add new tour package' }) }}</span>
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="pkg in packagesStore.packages"
        :key="pkg.id"
        class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
      >
        <div>
          <div class="h-44 relative overflow-hidden">
            <img :src="pkg.coverImage" :alt="langStore.t(pkg.title)" class="w-full h-full object-cover" />
            <div class="absolute top-3 right-3 flex items-center gap-1.5">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] shadow">
                {{ langStore.t(pkg.badge) }}
              </span>
              <span v-if="pkg.featured" class="px-2 py-0.5 rounded-full bg-slate-950 text-amber-300 text-[10px] font-bold">
                {{ langStore.t({ ar: 'مميز ⭐', en: 'Featured ⭐' }) }}
              </span>
            </div>
          </div>

          <div class="p-5 space-y-3">
            <div class="text-[11px] text-slate-500 font-bold">
              📍 {{ langStore.t(pkg.destinationName) }} • ⏳ {{ pkg.durationDays }} {{ langStore.t({ ar: 'أيام', en: 'days' }) }}
            </div>
            <h3 class="font-bold text-slate-900 text-sm line-clamp-2">
              {{ langStore.t(pkg.title) }}
            </h3>
            <div class="text-2xl font-black text-amber-600 font-display">
              {{ pkg.priceKWD }} <span class="text-xs text-slate-500 font-normal">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
          </div>
        </div>

        <div class="p-5 pt-0 border-t border-slate-100 flex items-center justify-between gap-2 mt-4">
          <router-link
            :to="'/packages/' + pkg.slug"
            target="_blank"
            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
          >
            {{ langStore.t({ ar: 'معاينة ↗', en: 'Preview ↗' }) }}
          </router-link>

          <div class="flex items-center gap-1.5">
            <button
              @click="openPackageDrawer(pkg)"
              class="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200"
            >
              {{ langStore.t({ ar: 'تعديل ✏️', en: 'Edit ✏️' }) }}
            </button>
            <button
              @click="packagesStore.toggleFeatured(pkg.id).then(r => report(r, langStore.t({ ar: 'تم تحديث حالة التمييز', en: 'Featured status updated' }), langStore.t({ ar: 'البرامج السياحية', en: 'Tour packages' })))"
              class="px-2 py-1.5 rounded-xl border border-slate-200 text-xs font-bold hover:bg-amber-50"
            >
              {{ pkg.featured ? '⭐' : '☆' }}
            </button>
            <button
              @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف البرنامج السياحي', en: 'Delete tour package' }), langStore.t({ ar: `هل أنت متأكد من حذف البرنامج (${langStore.t(pkg.title)})؟`, en: `Are you sure you want to delete the package (${langStore.t(pkg.title)})?` }), () => packagesStore.deletePackage(pkg.id))"
              class="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "packages" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, packagesStore, report, triggerDeleteConfirm, openPackageDrawer } = useAdmin()
</script>
