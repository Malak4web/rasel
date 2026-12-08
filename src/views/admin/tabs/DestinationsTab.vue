<template>
  <section class="space-y-5 animate-fadeIn">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'إدارة الوجهات السياحية العالمية', en: 'Global destinations' }) }}</h2>
        <p class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'التحكم في وجهات السفر المعروضة بالموقع وصورها ووصفها عبر نافذة جانبية منبثقة', en: 'Manage the destinations shown on the site, with their images and descriptions, from a side panel' }) }}</p>
      </div>

      <button
        @click="openDestinationDrawer()"
        class="btn-primary btn-sm shrink-0"
      >
        <AppIcon name="plus" :size="16" />
        <span>{{ langStore.t({ ar: 'إضافة وجهة سياحية جديدة', en: 'Add new destination' }) }}</span>
      </button>
    </div>

    <div v-if="destStore.error" role="alert" class="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center justify-between gap-3 text-sm font-bold text-red-700">
      <span>{{ destStore.error }}</span>
      <button type="button" @click="destStore.fetchDestinations()" class="btn-secondary btn-sm shrink-0">{{ langStore.t({ ar: 'إعادة المحاولة', en: 'Retry' }) }}</button>
    </div>
    <div v-else-if="destStore.loading && !destStore.loaded" class="surface py-12 text-center text-sm text-slate-500">
      {{ langStore.t({ ar: 'جاري تحميل الوجهات...', en: 'Loading destinations...' }) }}
    </div>

    <div v-if="destStore.destinations.length" class="surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-start text-sm">
          <tbody>
            <tr
              v-for="dest in destStore.destinations"
              :key="dest.id"
              class="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50"
            >
              <td class="px-4 py-3">
                <div class="flex items-center gap-3 min-w-[280px]">
                  <img :src="dest.image" :alt="langStore.t(dest.name)" class="h-11 w-16 shrink-0 rounded-lg object-cover bg-slate-100" />
                  <div class="min-w-0">
                    <div class="font-bold text-slate-900">{{ langStore.t(dest.title || dest.name) }}</div>
                    <div class="mt-0.5 flex items-center gap-1 text-[13px] text-slate-500">
                      <AppIcon name="pin" :size="14" />
                      <span>{{ langStore.t(dest.name) }}</span>
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 hidden lg:table-cell">
                <p class="max-w-xl text-[13px] text-slate-600 line-clamp-2 leading-relaxed">{{ langStore.t(dest.description) }}</p>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <button
                  @click="destStore.togglePopular(dest.id).then(r => report(r, langStore.t({ ar: 'تم تحديث حالة الوجهة', en: 'Destination status updated' }), langStore.t({ ar: 'الوجهات السياحية', en: 'Destinations' })))"
                  :aria-pressed="!!dest.popular"
                  class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors"
                  :class="dest.popular ? 'bg-amber-50 text-amber-700 hover:bg-amber-100' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
                >
                  <AppIcon v-if="dest.popular" name="bolt" :size="13" />
                  {{ dest.popular ? langStore.t({ ar: 'شائع', en: 'Popular' }) : langStore.t({ ar: 'عادي', en: 'Regular' }) }}
                </button>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-end gap-1">
                  <button
                    :aria-label="langStore.t({ ar: 'تعديل', en: 'Edit' })"
                    :title="langStore.t({ ar: 'تعديل', en: 'Edit' })"
                    @click="openDestinationDrawer(dest)"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    <AppIcon name="edit" :size="16" />
                  </button>
                  <button
                    :aria-label="langStore.t({ ar: 'حذف الوجهة', en: 'Delete destination' })"
                    :title="langStore.t({ ar: 'حذف', en: 'Delete' })"
                    @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف الوجهة', en: 'Delete destination' }), langStore.t({ ar: `هل أنت متأكد من حذف الوجهة (${langStore.t(dest.name)})؟`, en: `Are you sure you want to delete the destination (${langStore.t(dest.name)})?` }), () => destStore.deleteDestination(dest.id))"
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
// Admin tab "destinations" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, destStore, report, triggerDeleteConfirm, openDestinationDrawer } = useAdmin()
</script>
