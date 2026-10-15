<template>
  <section class="space-y-8 animate-fadeIn">
    <div v-if="analyticsStore.error" role="alert" class="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
      {{ analyticsStore.error }}
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div class="bg-white p-6 rounded-3xl border border-slate-200 space-y-2 shadow-sm">
        <div class="text-xs text-slate-500 font-semibold">{{ langStore.t({ ar: 'الإيرادات المؤكدة', en: 'Confirmed revenue' }) }}</div>
        <div class="text-3xl font-black text-slate-900 font-display">
          {{ analyticsStore.kpis.revenueKwd === null ? '—' : formatKwd(analyticsStore.kpis.revenueKwd) }} <span class="text-sm">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
        </div>
        <div class="text-[11px] text-slate-400">{{ langStore.t({ ar: 'الحجوزات المؤكدة والمكتملة فقط (بدون الملغي وقيد المراجعة)', en: 'Confirmed and completed bookings only (excluding cancelled and under review)' }) }}</div>
      </div>

      <div class="bg-white p-6 rounded-3xl border border-slate-200 space-y-2 shadow-sm">
        <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
          <span>{{ langStore.t({ ar: 'إجمالي الحجوزات', en: 'Total bookings' }) }}</span>
          <span v-if="analyticsStore.kpis.pendingBookings !== null" class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-black font-mono border border-amber-200">{{ analyticsStore.kpis.pendingBookings }} {{ langStore.t({ ar: 'قيد المراجعة', en: 'under review' }) }}</span>
        </div>
        <div class="text-3xl font-black text-amber-600 font-display">{{ analyticsStore.kpis.bookings ?? '—' }}</div>
        <div class="text-[11px] text-slate-400">
          <span v-for="(count, code) in analyticsStore.bookingsByStatus" :key="code" class="ml-2">{{ bookingStatusLabel(code) }}: {{ count }}</span>
        </div>
      </div>

      <div class="bg-white p-6 rounded-3xl border border-slate-200 space-y-2 shadow-sm">
        <div class="text-xs text-slate-500 font-semibold">{{ langStore.t({ ar: 'صافي إيرادات وكلاء B2B', en: 'B2B agent net revenue' }) }}</div>
        <div class="text-3xl font-black text-emerald-600 font-display">
          {{ analyticsStore.kpis.b2bNetRevenueKwd === null ? '—' : formatKwd(analyticsStore.kpis.b2bNetRevenueKwd) }} <span class="text-sm">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
        </div>
        <div class="text-[11px] text-slate-400">{{ langStore.t({ ar: 'بعد خصم عمولات الوكلاء', en: 'After agent commissions' }) }}</div>
      </div>

      <div class="bg-white p-6 rounded-3xl border border-slate-200 space-y-2 shadow-sm">
        <div class="text-xs text-slate-500 font-semibold">{{ langStore.t({ ar: 'وكلاء B2B المعتمدين', en: 'Approved B2B agents' }) }}</div>
        <div class="text-3xl font-black text-indigo-700 font-display">{{ analyticsStore.kpis.activeAgents ?? '—' }}</div>
        <div class="text-[11px] text-slate-400">{{ langStore.t({ ar: 'وكالات بحالة «معتمد»', en: 'Agencies with “Approved” status' }) }}</div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div class="lg:col-span-8 bg-white p-7 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
        <div>
          <h3 class="text-base font-bold text-slate-900">{{ langStore.t({ ar: 'الحجوزات الشهرية (آخر 12 شهراً)', en: 'Monthly bookings (last 12 months)' }) }}</h3>
          <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'عدد الحجوزات غير الملغاة حسب شهر الإنشاء', en: 'Non-cancelled bookings by month created' }) }}</p>
        </div>

        <div v-if="analyticsStore.loading && !analyticsStore.loaded" class="h-64 flex items-center justify-center text-xs text-slate-400">{{ langStore.t({ ar: 'جاري التحميل…', en: 'Loading…' }) }}</div>
        <div v-else class="h-64 flex items-end justify-between gap-2 pt-8 px-2 border-b border-slate-100" role="img" :aria-label="langStore.t({ ar: 'الحجوزات الشهرية: ', en: 'Monthly bookings: ' }) + analyticsStore.monthlyData.map(m => m.month + ' ' + m.count).join(langStore.t({ ar: '، ', en: ', ' }))">
          <div v-for="m in analyticsStore.monthlyData" :key="m.key" class="flex-1 flex flex-col items-center gap-2 h-full justify-end">
            <div class="text-[10px] text-slate-600 font-bold">{{ m.count }}</div>
            <div class="w-full rounded-t-lg bg-amber-400" :style="{ height: (m.count / analyticsStore.monthlyMax) * 85 + '%' }"></div>
            <div class="text-[10px] text-slate-500 truncate max-w-[40px] font-medium">{{ m.month }}</div>
          </div>
        </div>
      </div>

      <div class="lg:col-span-4 bg-white p-7 rounded-3xl border border-slate-200 space-y-5 shadow-sm">
        <div>
          <h3 class="text-base font-bold text-slate-900">{{ langStore.t({ ar: 'الأكثر حجزاً', en: 'Most booked' }) }}</h3>
          <p class="text-xs text-slate-500 mt-1 font-medium">{{ langStore.t({ ar: 'البرامج حسب عدد الحجوزات غير الملغاة', en: 'Packages by number of non-cancelled bookings' }) }}</p>
        </div>

        <div v-if="analyticsStore.topPackages.length" class="space-y-3">
          <div v-for="p in analyticsStore.topPackages" :key="p.name" class="space-y-1">
            <div class="flex justify-between text-xs">
              <span class="text-slate-700 font-medium truncate">{{ p.name }}</span>
              <span class="font-bold text-slate-900 font-mono">{{ p.bookings }}</span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div class="h-full rounded-full bg-amber-400" :style="{ width: (p.bookings / analyticsStore.topPackages[0].bookings) * 100 + '%' }"></div>
            </div>
          </div>
        </div>
        <div v-else class="text-xs text-slate-400">{{ langStore.t({ ar: 'لا توجد حجوزات بعد.', en: 'No bookings yet.' }) }}</div>

        <div v-if="!analyticsStore.trafficTrackingConnected" class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
          {{ langStore.t({ ar: 'الزيارات ومعدل التحويل غير متاحين: لا يوجد مصدر لتتبع الزيارات مربوط بالمنظومة بعد (مثل Google Analytics).', en: 'Visits and conversion rate are unavailable: no traffic tracking source (such as Google Analytics) is connected yet.' }) }}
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
