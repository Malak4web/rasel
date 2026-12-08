<template>
  <section class="space-y-5 animate-fadeIn">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'إدارة العروض الخاصة والخصومات', en: 'Special offers & discounts' }) }}</h2>
        <p class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'إضافة وتحديث عروض المواسم، نسب الخصومات، والأسعار المخفضة', en: 'Add and update seasonal offers, discount rates and reduced prices' }) }}</p>
      </div>

      <button
        @click="openOfferDrawer()"
        class="btn-primary btn-sm shrink-0"
      >
        <AppIcon name="plus" :size="16" />
        <span>{{ langStore.t({ ar: 'إضافة عرض ترويجي جديد', en: 'Add new promotion' }) }}</span>
      </button>
    </div>

    <div v-if="offersStore.error" role="alert" class="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center justify-between gap-3 text-sm font-bold text-red-700">
      <span>{{ offersStore.error }}</span>
      <button type="button" @click="offersStore.fetchOffers({ admin: true })" class="btn-secondary btn-sm shrink-0">{{ langStore.t({ ar: 'إعادة المحاولة', en: 'Retry' }) }}</button>
    </div>
    <div v-else-if="offersStore.loading && !offersStore.loaded" class="surface py-12 text-center text-sm text-slate-500">
      {{ langStore.t({ ar: 'جاري تحميل العروض...', en: 'Loading offers...' }) }}
    </div>

    <div v-if="offersStore.offers.length" class="surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-start text-sm">
          <tbody>
            <tr
              v-for="off in offersStore.offers"
              :key="off.id"
              class="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50"
            >
              <td class="px-4 py-3">
                <div class="flex items-center gap-3 min-w-[240px]">
                  <img :src="off.image" :alt="langStore.t(off.title)" class="h-11 w-16 shrink-0 rounded-lg object-cover bg-slate-100" />
                  <div class="min-w-0">
                    <span class="block font-bold text-slate-900">{{ langStore.t(off.title) }}</span>
                    <div class="mt-1 flex flex-wrap items-center gap-1.5">
                      <span v-if="off.isReel" class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold bg-amber-50 text-amber-800">
                        <AppIcon name="video" :size="11" />
                        {{ langStore.t({ ar: 'ريلز', en: 'Reel' }) }}
                      </span>
                      <OfferCountdown :offer="off" compact />
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span class="rounded-full px-2.5 py-0.5 text-xs font-bold bg-red-50 text-red-700">
                  {{ langStore.t({ ar: 'خصم', en: 'Save' }) }} {{ off.discountPercent || (off.discount ? parseInt(off.discount) : 20) }}%
                </span>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span class="font-extrabold text-slate-900">{{ off.dealPriceKWD || off.offerPriceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
                <span class="ms-2 text-[13px] text-slate-400 line-through">{{ off.originalPriceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-end gap-1">
                  <button
                    :aria-label="langStore.t({ ar: 'تعديل', en: 'Edit' })"
                    :title="langStore.t({ ar: 'تعديل', en: 'Edit' })"
                    @click="openOfferDrawer(off)"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    <AppIcon name="edit" :size="16" />
                  </button>
                  <button
                    :aria-label="langStore.t({ ar: 'حذف العرض', en: 'Delete offer' })"
                    :title="langStore.t({ ar: 'حذف', en: 'Delete' })"
                    @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف العرض', en: 'Delete offer' }), langStore.t({ ar: `هل أنت متأكد من حذف العرض (${langStore.t(off.title)})؟`, en: `Are you sure you want to delete the offer (${langStore.t(off.title)})?` }), () => offersStore.deleteOffer(off.id))"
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
// Admin tab "offers" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'
import OfferCountdown from '../../../components/ui/OfferCountdown.vue'

const { langStore, offersStore, triggerDeleteConfirm, openOfferDrawer } = useAdmin()
</script>
