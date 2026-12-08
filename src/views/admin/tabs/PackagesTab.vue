<template>
  <section class="space-y-5 animate-fadeIn">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'إدارة كتالوج البرامج والرحلات السياحية', en: 'Tour packages & trips catalog' }) }}</h2>
        <p class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'إضافة برامج جديدة، تعديل الأسعار، ومزامنة فورية مع الصفحة العامة', en: 'Add new packages, edit prices and sync instantly with the public site' }) }}</p>
      </div>

      <button
        v-if="authStore.can('packages.manage')"
        @click="openPackageDrawer()"
        class="btn-primary btn-sm shrink-0"
      >
        <AppIcon name="plus" :size="16" />
        <span>{{ langStore.t({ ar: 'إضافة برنامج سياحي جديد', en: 'Add new tour package' }) }}</span>
      </button>
    </div>

    <div v-if="packagesStore.error" role="alert" class="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center justify-between gap-3 text-sm font-bold text-red-700">
      <span>{{ packagesStore.error }}</span>
      <button type="button" @click="packagesStore.fetchPackages()" class="btn-secondary btn-sm shrink-0">{{ langStore.t({ ar: 'إعادة المحاولة', en: 'Retry' }) }}</button>
    </div>
    <div v-else-if="packagesStore.loading && !packagesStore.loaded" class="surface py-12 text-center text-sm text-slate-500">
      {{ langStore.t({ ar: 'جاري تحميل البرامج...', en: 'Loading packages...' }) }}
    </div>

    <div v-if="packagesStore.packages.length" class="surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-start text-sm">
          <tbody>
            <tr
              v-for="pkg in packagesStore.packages"
              :key="pkg.id"
              class="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50"
            >
              <td class="px-4 py-3">
                <div class="flex items-center gap-3 min-w-[300px]">
                  <img :src="pkg.coverImage" :alt="langStore.t(pkg.title)" class="h-11 w-16 shrink-0 rounded-lg object-cover bg-slate-100" />
                  <div class="min-w-0">
                    <div class="font-bold text-slate-900 line-clamp-1">{{ langStore.t(pkg.title) }}</div>
                    <div class="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-slate-500">
                      <span class="inline-flex items-center gap-1"><AppIcon name="pin" :size="14" /> {{ langStore.t(pkg.destinationName) }}</span>
                      <span class="inline-flex items-center gap-1"><AppIcon name="clock" :size="14" /> {{ pkg.durationDays }} {{ langStore.t({ ar: 'أيام', en: 'days' }) }}</span>
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span v-if="pkg.badge" class="rounded-full px-2.5 py-0.5 text-xs font-bold bg-amber-50 text-amber-700 whitespace-nowrap">
                    {{ langStore.t(pkg.badge) }}
                  </span>
                  <span v-if="pkg.featured" class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold bg-slate-100 text-slate-700 whitespace-nowrap">
                    <AppIcon name="star" :size="12" class="fill-current text-gold" />
                    {{ langStore.t({ ar: 'مميز', en: 'Featured' }) }}
                  </span>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span class="font-extrabold text-slate-900">{{ pkg.priceKWD }}</span>
                <span class="ms-1 text-[13px] text-slate-500">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-end gap-1">
                  <router-link
                    :to="'/packages/' + pkg.slug"
                    target="_blank"
                    :aria-label="langStore.t({ ar: 'معاينة', en: 'Preview' })"
                    :title="langStore.t({ ar: 'معاينة', en: 'Preview' })"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    <AppIcon name="external" :size="16" />
                  </router-link>
                  <template v-if="authStore.can('packages.manage')">
                    <button
                      :aria-label="langStore.t({ ar: 'تعديل', en: 'Edit' })"
                      :title="langStore.t({ ar: 'تعديل', en: 'Edit' })"
                      @click="openPackageDrawer(pkg)"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                    >
                      <AppIcon name="edit" :size="16" />
                    </button>
                    <button
                      :aria-label="langStore.t({ ar: 'مميز', en: 'Featured' })"
                      :title="langStore.t({ ar: 'مميز', en: 'Featured' })"
                      :aria-pressed="!!pkg.featured"
                      @click="packagesStore.toggleFeatured(pkg.id).then(r => report(r, langStore.t({ ar: 'تم تحديث حالة التمييز', en: 'Featured status updated' }), langStore.t({ ar: 'البرامج السياحية', en: 'Tour packages' })))"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-slate-100"
                      :class="pkg.featured ? 'text-gold-dark' : 'text-slate-400 hover:text-slate-700'"
                    >
                      <AppIcon name="star" :size="16" :class="pkg.featured && 'fill-current text-gold'" />
                    </button>
                    <button
                      :aria-label="langStore.t({ ar: 'حذف البرنامج السياحي', en: 'Delete tour package' })"
                      :title="langStore.t({ ar: 'حذف البرنامج السياحي', en: 'Delete tour package' })"
                      @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف البرنامج السياحي', en: 'Delete tour package' }), langStore.t({ ar: `هل أنت متأكد من حذف البرنامج (${langStore.t(pkg.title)})؟`, en: `Are you sure you want to delete the package (${langStore.t(pkg.title)})?` }), () => packagesStore.deletePackage(pkg.id))"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <AppIcon name="trash" :size="16" />
                    </button>
                  </template>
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
// Admin tab "packages" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, authStore, packagesStore, report, triggerDeleteConfirm, openPackageDrawer } = useAdmin()
</script>
