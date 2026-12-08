<template>
  <section class="space-y-5 animate-fadeIn">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 class="text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'إدارة التقييمات وتجارب العملاء', en: 'Reviews & customer testimonials' }) }}</h2>
        <p class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'مراجعة التقييمات، اعتمادها للظهور في الصفحة الرئيسية، أو إضافة تقييمات جديدة', en: 'Review testimonials, approve them for the home page, or add new ones' }) }}</p>
      </div>

      <button
        @click="openReviewDrawer()"
        class="btn-primary btn-sm shrink-0"
      >
        <AppIcon name="plus" :size="16" />
        <span>{{ langStore.t({ ar: 'إضافة تقييم عميل جديد', en: 'Add new customer review' }) }}</span>
      </button>
    </div>

    <div v-if="reviewsStore.error" role="alert" class="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center justify-between gap-3 text-sm font-bold text-red-700">
      <span>{{ reviewsStore.error }}</span>
      <button type="button" @click="reviewsStore.fetchReviews({ admin: true })" class="btn-secondary btn-sm shrink-0">{{ langStore.t({ ar: 'إعادة المحاولة', en: 'Retry' }) }}</button>
    </div>
    <div v-else-if="reviewsStore.loading && !reviewsStore.loaded" class="surface py-12 text-center text-sm text-slate-500">
      {{ langStore.t({ ar: 'جاري تحميل التقييمات...', en: 'Loading reviews...' }) }}
    </div>

    <ul v-if="reviewsStore.reviews.length" class="surface divide-y divide-slate-100 overflow-hidden">
      <li
        v-for="rev in reviewsStore.reviews"
        :key="rev.id"
        class="flex flex-col gap-3 px-4 py-4 sm:px-5 lg:flex-row lg:items-start transition-colors hover:bg-slate-50"
      >
        <div class="flex items-center gap-3 lg:w-64 lg:shrink-0">
          <img :src="rev.avatar" alt="User" class="h-10 w-10 shrink-0 rounded-full object-cover border border-slate-200" />
          <div class="min-w-0">
            <h4 class="font-bold text-slate-900 text-sm">{{ rev.name }}</h4>
            <div class="text-[13px] text-slate-500 truncate">{{ rev.country || rev.location }} • {{ rev.trip }}</div>
          </div>
        </div>

        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex items-center gap-1 text-[13px] font-bold text-slate-900" dir="ltr">
            <AppIcon name="star" :size="14" class="fill-current text-gold" />
            <span>{{ rev.rating }}.0</span>
          </div>
          <p class="text-sm text-slate-600 leading-relaxed line-clamp-2">"{{ langStore.t(rev.comment) }}"</p>
        </div>

        <div class="flex shrink-0 items-center gap-1.5">
          <span
            class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold"
            :class="rev.approved !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'"
          >
            <AppIcon v-if="rev.approved !== false" name="check" :size="13" />
            {{ rev.approved !== false ? langStore.t({ ar: 'معتمد ومفعل', en: 'Approved & live' }) : langStore.t({ ar: 'مخفي', en: 'Hidden' }) }}
          </span>

          <button
            @click="reviewsStore.toggleApproval(rev.id).then(r => report(r, langStore.t({ ar: 'تم تحديث حالة نشر التقييم', en: 'Review publish status updated' }), langStore.t({ ar: 'التقييمات', en: 'Reviews' })))"
            class="ms-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100"
          >
            {{ rev.approved !== false ? langStore.t({ ar: 'إخفاء', en: 'Hide' }) : langStore.t({ ar: 'نشر', en: 'Publish' }) }}
          </button>
          <button
            :aria-label="langStore.t({ ar: 'تعديل', en: 'Edit' })"
            :title="langStore.t({ ar: 'تعديل', en: 'Edit' })"
            @click="openReviewDrawer(rev)"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <AppIcon name="edit" :size="16" />
          </button>
          <button
            :aria-label="langStore.t({ ar: 'حذف التقييم', en: 'Delete review' })"
            :title="langStore.t({ ar: 'حذف التقييم', en: 'Delete review' })"
            @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف التقييم', en: 'Delete review' }), langStore.t({ ar: `هل أنت متأكد من حذف تقييم العميل (${rev.name})؟`, en: `Are you sure you want to delete the review by (${rev.name})?` }), () => reviewsStore.deleteReview(rev.id))"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <AppIcon name="trash" :size="16" />
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup>
// Admin tab "reviews" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, reviewsStore, report, triggerDeleteConfirm, openReviewDrawer } = useAdmin()
</script>
