<template>
  <section class="space-y-5 animate-fadeIn">
    <div v-if="analyticsStore.error" role="alert" class="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
      <AppIcon name="alert" :size="18" class="mt-0.5" />
      <span>{{ analyticsStore.error }}</span>
    </div>

    <!-- KPI row: number + label -->
    <dl class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200">
      <div class="bg-white px-5 py-4">
        <dt class="text-[13px] font-bold text-slate-500">{{ langStore.t({ ar: 'الإيرادات المؤكدة', en: 'Confirmed revenue' }) }}</dt>
        <dd class="mt-1 text-2xl font-extrabold text-slate-900 tabular">
          {{ analyticsStore.kpis.revenueKwd === null ? '—' : formatKwd(analyticsStore.kpis.revenueKwd) }} <span class="text-sm font-bold text-slate-500">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
        </dd>
        <dd class="mt-1 text-xs text-slate-400">{{ langStore.t({ ar: 'الحجوزات المؤكدة والمكتملة فقط (بدون الملغي وقيد المراجعة)', en: 'Confirmed and completed bookings only (excluding cancelled and under review)' }) }}</dd>
      </div>

      <div class="bg-white px-5 py-4">
        <dt class="flex items-center justify-between gap-2 text-[13px] font-bold text-slate-500">
          <span>{{ langStore.t({ ar: 'إجمالي الحجوزات', en: 'Total bookings' }) }}</span>
          <span v-if="analyticsStore.kpis.pendingBookings !== null" class="rounded-full px-2.5 py-0.5 text-xs font-bold bg-amber-50 text-amber-700 tabular">{{ analyticsStore.kpis.pendingBookings }} {{ langStore.t({ ar: 'قيد المراجعة', en: 'under review' }) }}</span>
        </dt>
        <dd class="mt-1 text-2xl font-extrabold text-slate-900 tabular">{{ analyticsStore.kpis.bookings ?? '—' }}</dd>
        <dd class="mt-1 flex flex-wrap gap-x-3 text-xs text-slate-400">
          <span v-for="(count, code) in analyticsStore.bookingsByStatus" :key="code">{{ bookingStatusLabel(code) }}: {{ count }}</span>
        </dd>
      </div>

      <div class="bg-white px-5 py-4">
        <dt class="text-[13px] font-bold text-slate-500">{{ langStore.t({ ar: 'صافي إيرادات وكلاء B2B', en: 'B2B agent net revenue' }) }}</dt>
        <dd class="mt-1 text-2xl font-extrabold text-slate-900 tabular">
          {{ analyticsStore.kpis.b2bNetRevenueKwd === null ? '—' : formatKwd(analyticsStore.kpis.b2bNetRevenueKwd) }} <span class="text-sm font-bold text-slate-500">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
        </dd>
        <dd class="mt-1 text-xs text-slate-400">{{ langStore.t({ ar: 'بعد خصم عمولات الوكلاء', en: 'After agent commissions' }) }}</dd>
      </div>

      <div class="bg-white px-5 py-4">
        <dt class="text-[13px] font-bold text-slate-500">{{ langStore.t({ ar: 'وكلاء B2B المعتمدين', en: 'Approved B2B agents' }) }}</dt>
        <dd class="mt-1 text-2xl font-extrabold text-slate-900 tabular">{{ analyticsStore.kpis.activeAgents ?? '—' }}</dd>
        <dd class="mt-1 text-xs text-slate-400">{{ langStore.t({ ar: 'وكالات بحالة «معتمد»', en: 'Agencies with “Approved” status' }) }}</dd>
      </div>
    </dl>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div class="lg:col-span-8 surface p-5 sm:p-6">
        <div>
          <h3 class="text-base font-extrabold text-slate-900">{{ langStore.t({ ar: 'الحجوزات الشهرية (آخر 12 شهراً)', en: 'Monthly bookings (last 12 months)' }) }}</h3>
          <p class="mt-1 text-[13px] text-slate-500">{{ langStore.t({ ar: 'عدد الحجوزات غير الملغاة حسب شهر الإنشاء', en: 'Non-cancelled bookings by month created' }) }}</p>
        </div>

        <div v-if="analyticsStore.loading && !analyticsStore.loaded" class="mt-4 h-64 flex items-center justify-center text-sm text-slate-400">{{ langStore.t({ ar: 'جاري التحميل…', en: 'Loading…' }) }}</div>
        <div v-else class="mt-4 h-64 flex items-end justify-between gap-1.5 sm:gap-2 pt-6 border-b border-slate-200" role="img" :aria-label="langStore.t({ ar: 'الحجوزات الشهرية: ', en: 'Monthly bookings: ' }) + analyticsStore.monthlyData.map(m => m.month + ' ' + m.count).join(langStore.t({ ar: '، ', en: ', ' }))">
          <div v-for="m in analyticsStore.monthlyData" :key="m.key" class="group flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
            <div class="text-[11px] font-bold text-slate-500 tabular transition-colors group-hover:text-slate-900">{{ m.count }}</div>
            <div class="w-full max-w-[44px] rounded-t-md bg-amber-300 transition-colors group-hover:bg-amber-400" :style="{ height: (m.count / analyticsStore.monthlyMax) * 85 + '%' }"></div>
          </div>
        </div>
        <div v-if="!(analyticsStore.loading && !analyticsStore.loaded)" class="mt-2 flex justify-between gap-1.5 sm:gap-2" aria-hidden="true">
          <div v-for="m in analyticsStore.monthlyData" :key="m.key" class="flex-1 text-center text-[11px] text-slate-500 truncate">{{ m.month }}</div>
        </div>
      </div>

      <div class="lg:col-span-4 surface p-5 sm:p-6 space-y-5">
        <div>
          <h3 class="text-base font-extrabold text-slate-900">{{ langStore.t({ ar: 'الأكثر حجزاً', en: 'Most booked' }) }}</h3>
          <p class="mt-1 text-[13px] text-slate-500">{{ langStore.t({ ar: 'البرامج حسب عدد الحجوزات غير الملغاة', en: 'Packages by number of non-cancelled bookings' }) }}</p>
        </div>

        <ol v-if="analyticsStore.topPackages.length" class="space-y-3.5">
          <li v-for="p in analyticsStore.topPackages" :key="p.name" class="space-y-1.5">
            <div class="flex justify-between gap-3 text-sm">
              <span class="text-slate-700 truncate">{{ p.name }}</span>
              <span class="font-bold text-slate-900 tabular">{{ p.bookings }}</span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div class="h-full rounded-full bg-amber-400" :style="{ width: (p.bookings / analyticsStore.topPackages[0].bookings) * 100 + '%' }"></div>
            </div>
          </li>
        </ol>
        <div v-else class="text-sm text-slate-400">{{ langStore.t({ ar: 'لا توجد حجوزات بعد.', en: 'No bookings yet.' }) }}</div>

        <div v-if="!analyticsStore.trafficTrackingConnected" class="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-3 text-[13px] text-slate-600">
          <AppIcon name="info" :size="16" class="mt-0.5 text-slate-400" />
          <span>{{ langStore.t({ ar: 'الزيارات ومعدل التحويل غير متاحين: لا يوجد مصدر لتتبع الزيارات مربوط بالمنظومة بعد (مثل Google Analytics).', en: 'Visits and conversion rate are unavailable: no traffic tracking source (such as Google Analytics) is connected yet.' }) }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "analytics" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, analyticsStore, formatKwd, bookingStatusLabel } = useAdmin()
</script>
