<template>
  <section class="space-y-6 animate-fadeIn">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <div>
        <h2 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'إدارة العروض الخاصة والخصومات', en: 'Special offers & discounts' }) }}</h2>
        <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'إضافة وتحديث عروض المواسم، نسب الخصومات، والأسعار المخفضة', en: 'Add and update seasonal offers, discount rates and reduced prices' }) }}</p>
      </div>

      <button
        @click="openOfferDrawer()"
        class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
      >
        <span>{{ langStore.t({ ar: '➕ إضافة عرض ترويجي جديد', en: '➕ Add new promotion' }) }}</span>
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="off in offersStore.offers"
        :key="off.id"
        class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
      >
        <div>
          <div class="h-40 relative">
            <img :src="off.image" :alt="langStore.t(off.title)" class="w-full h-full object-cover" />
            <span class="absolute top-3 right-3 px-3 py-1 rounded-full bg-red-600 text-white text-xs font-black shadow-md">
              {{ langStore.t({ ar: 'خصم', en: 'Save' }) }} {{ off.discountPercent || (off.discount ? parseInt(off.discount) : 20) }}%
            </span>
          </div>

          <div class="p-5 space-y-3">
            <h3 class="font-bold text-slate-900 text-sm">{{ langStore.t(off.title) }}</h3>
            <div class="flex items-center gap-2">
              <span class="text-2xl font-black text-amber-600 font-display">{{ off.dealPriceKWD || off.offerPriceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
              <span class="text-xs text-slate-400 line-through">{{ off.originalPriceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
          </div>
        </div>

        <div class="p-5 pt-0 border-t border-slate-100 flex items-center justify-between mt-3">
          <button
            @click="openOfferDrawer(off)"
            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
          >
            {{ langStore.t({ ar: 'تعديل ✏️', en: 'Edit ✏️' }) }}
          </button>
          <button
            @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف العرض', en: 'Delete offer' }), langStore.t({ ar: `هل أنت متأكد من حذف العرض (${langStore.t(off.title)})؟`, en: `Are you sure you want to delete the offer (${langStore.t(off.title)})?` }), () => offersStore.deleteOffer(off.id))"
            class="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200"
          >
            {{ langStore.t({ ar: 'حذف', en: 'Delete' }) }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "offers" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, offersStore, triggerDeleteConfirm, openOfferDrawer } = useAdmin()
</script>
