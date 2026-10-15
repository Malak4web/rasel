<template>
  <section class="space-y-6 animate-fadeIn">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <div>
        <h2 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'إدارة الوجهات السياحية العالمية', en: 'Global destinations' }) }}</h2>
        <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'التحكم في وجهات السفر المعروضة بالموقع وصورها ووصفها عبر نافذة جانبية منبثقة', en: 'Manage the destinations shown on the site, with their images and descriptions, from a side panel' }) }}</p>
      </div>

      <button
        @click="openDestinationDrawer()"
        class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
      >
        <span>{{ langStore.t({ ar: '➕ إضافة وجهة سياحية جديدة', en: '➕ Add new destination' }) }}</span>
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="dest in destStore.destinations"
        :key="dest.id"
        class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
      >
        <div>
          <div class="h-40 relative">
            <img :src="dest.image" :alt="langStore.t(dest.name)" class="w-full h-full object-cover" />
            <span class="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-sm text-amber-300 text-[10px] font-bold">
              📍 {{ langStore.t(dest.name) }}
            </span>
          </div>

          <div class="p-5 space-y-2">
            <h3 class="font-bold text-slate-900 text-sm">{{ langStore.t(dest.title || dest.name) }}</h3>
            <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">{{ langStore.t(dest.description) }}</p>
          </div>
        </div>

        <div class="p-5 pt-0 border-t border-slate-100 flex items-center justify-between mt-3">
          <button
            @click="openDestinationDrawer(dest)"
            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
          >
            {{ langStore.t({ ar: 'تعديل ✏️', en: 'Edit ✏️' }) }}
          </button>
          <div class="flex items-center gap-1.5">
            <button
              @click="destStore.togglePopular(dest.id).then(r => report(r, langStore.t({ ar: 'تم تحديث حالة الوجهة', en: 'Destination status updated' }), langStore.t({ ar: 'الوجهات السياحية', en: 'Destinations' })))"
              class="px-2 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
              :class="dest.popular ? 'bg-amber-50 text-amber-900 border-amber-300' : ''"
            >
              {{ dest.popular ? langStore.t({ ar: 'شائع 🔥', en: 'Popular 🔥' }) : langStore.t({ ar: 'عادي', en: 'Regular' }) }}
            </button>
            <button
              @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف الوجهة', en: 'Delete destination' }), langStore.t({ ar: `هل أنت متأكد من حذف الوجهة (${langStore.t(dest.name)})؟`, en: `Are you sure you want to delete the destination (${langStore.t(dest.name)})?` }), () => destStore.deleteDestination(dest.id))"
              class="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200"
            >
              {{ langStore.t({ ar: 'حذف', en: 'Delete' }) }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "destinations" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, destStore, report, triggerDeleteConfirm, openDestinationDrawer } = useAdmin()
</script>
