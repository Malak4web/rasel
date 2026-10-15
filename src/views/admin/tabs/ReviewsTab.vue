<template>
  <section class="space-y-6 animate-fadeIn">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <div>
        <h2 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'إدارة التقييمات وتجارب العملاء', en: 'Reviews & customer testimonials' }) }}</h2>
        <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'مراجعة التقييمات، اعتمادها للظهور في الصفحة الرئيسية، أو إضافة تقييمات جديدة', en: 'Review testimonials, approve them for the home page, or add new ones' }) }}</p>
      </div>

      <button
        @click="openReviewDrawer()"
        class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
      >
        <span>{{ langStore.t({ ar: '➕ إضافة تقييم عميل جديد', en: '➕ Add new customer review' }) }}</span>
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="rev in reviewsStore.reviews"
        :key="rev.id"
        class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4"
      >
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <img :src="rev.avatar" alt="User" class="w-10 h-10 rounded-full object-cover border border-amber-400/50" />
              <div>
                <h4 class="font-bold text-slate-900 text-xs">{{ rev.name }}</h4>
                <div class="text-[10px] text-slate-400">{{ rev.location }} • {{ rev.trip }}</div>
              </div>
            </div>
            <div class="text-amber-500 text-xs font-bold">★ {{ rev.rating }}.0</div>
          </div>

          <p class="text-xs text-slate-600 leading-relaxed italic">"{{ rev.comment }}"</p>
        </div>

        <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
          <span
            class="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
            :class="rev.approved !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
          >
            {{ rev.approved !== false ? langStore.t({ ar: 'معتمد ومفعل ✓', en: 'Approved & live ✓' }) : langStore.t({ ar: 'مخفي', en: 'Hidden' }) }}
          </span>

          <div class="flex items-center gap-1.5">
            <button
              @click="reviewsStore.toggleApproval(rev.id).then(r => report(r, langStore.t({ ar: 'تم تحديث حالة نشر التقييم', en: 'Review publish status updated' }), langStore.t({ ar: 'التقييمات', en: 'Reviews' })))"
              class="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
            >
              {{ rev.approved !== false ? langStore.t({ ar: 'إخفاء', en: 'Hide' }) : langStore.t({ ar: 'نشر', en: 'Publish' }) }}
            </button>
            <button
              @click="openReviewDrawer(rev)"
              class="px-2.5 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200"
            >
              {{ langStore.t({ ar: 'تعديل ✏️', en: 'Edit ✏️' }) }}
            </button>
            <button
              @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف التقييم', en: 'Delete review' }), langStore.t({ ar: `هل أنت متأكد من حذف تقييم العميل (${rev.name})؟`, en: `Are you sure you want to delete the review by (${rev.name})?` }), () => reviewsStore.deleteReview(rev.id))"
              class="px-2 py-1 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200"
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
// Admin tab "reviews" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, reviewsStore, report, triggerDeleteConfirm, openReviewDrawer } = useAdmin()
</script>
