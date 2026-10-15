<template>
  <section class="space-y-8 animate-fadeIn">
    <div v-if="analyticsStore.error" role="alert" class="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
      {{ analyticsStore.error }}
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div class="bg-white p-6 rounded-3xl border border-slate-200 space-y-2 shadow-sm">
        <div class="text-xs text-slate-500 font-semibold">الإيرادات المؤكدة</div>
        <div class="text-3xl font-black text-slate-900 font-display">
          {{ analyticsStore.kpis.revenueKwd === null ? '—' : formatKwd(analyticsStore.kpis.revenueKwd) }} <span class="text-sm">د.ك</span>
        </div>
        <div class="text-[11px] text-slate-400">الحجوزات المؤكدة والمكتملة فقط (بدون الملغي وقيد المراجعة)</div>
      </div>

      <div class="bg-white p-6 rounded-3xl border border-slate-200 space-y-2 shadow-sm">
        <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
          <span>إجمالي الحجوزات</span>
          <span v-if="analyticsStore.kpis.pendingBookings !== null" class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-black font-mono border border-amber-200">{{ analyticsStore.kpis.pendingBookings }} قيد المراجعة</span>
        </div>
        <div class="text-3xl font-black text-amber-600 font-display">{{ analyticsStore.kpis.bookings ?? '—' }}</div>
        <div class="text-[11px] text-slate-400">
          <span v-for="(count, code) in analyticsStore.bookingsByStatus" :key="code" class="ml-2">{{ bookingStatusLabel(code) }}: {{ count }}</span>
        </div>
      </div>

      <div class="bg-white p-6 rounded-3xl border border-slate-200 space-y-2 shadow-sm">
        <div class="text-xs text-slate-500 font-semibold">صافي إيرادات وكلاء B2B</div>
        <div class="text-3xl font-black text-emerald-600 font-display">
          {{ analyticsStore.kpis.b2bNetRevenueKwd === null ? '—' : formatKwd(analyticsStore.kpis.b2bNetRevenueKwd) }} <span class="text-sm">د.ك</span>
        </div>
        <div class="text-[11px] text-slate-400">بعد خصم عمولات الوكلاء</div>
      </div>

      <div class="bg-white p-6 rounded-3xl border border-slate-200 space-y-2 shadow-sm">
        <div class="text-xs text-slate-500 font-semibold">وكلاء B2B المعتمدين</div>
        <div class="text-3xl font-black text-indigo-700 font-display">{{ analyticsStore.kpis.activeAgents ?? '—' }}</div>
        <div class="text-[11px] text-slate-400">وكالات بحالة «معتمد»</div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div class="lg:col-span-8 bg-white p-7 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
        <div>
          <h3 class="text-base font-bold text-slate-900">الحجوزات الشهرية (آخر 12 شهراً)</h3>
          <p class="text-xs text-slate-500">عدد الحجوزات غير الملغاة حسب شهر الإنشاء</p>
        </div>

        <div v-if="analyticsStore.loading && !analyticsStore.loaded" class="h-64 flex items-center justify-center text-xs text-slate-400">جاري التحميل…</div>
        <div v-else class="h-64 flex items-end justify-between gap-2 pt-8 px-2 border-b border-slate-100" role="img" :aria-label="'الحجوزات الشهرية: ' + analyticsStore.monthlyData.map(m => m.month + ' ' + m.count).join('، ')">
          <div v-for="m in analyticsStore.monthlyData" :key="m.key" class="flex-1 flex flex-col items-center gap-2 h-full justify-end">
            <div class="text-[10px] text-slate-600 font-bold">{{ m.count }}</div>
            <div class="w-full rounded-t-lg bg-amber-400" :style="{ height: (m.count / analyticsStore.monthlyMax) * 85 + '%' }"></div>
            <div class="text-[10px] text-slate-500 truncate max-w-[40px] font-medium">{{ m.month }}</div>
          </div>
        </div>
      </div>

      <div class="lg:col-span-4 bg-white p-7 rounded-3xl border border-slate-200 space-y-5 shadow-sm">
        <div>
          <h3 class="text-base font-bold text-slate-900">الأكثر حجزاً</h3>
          <p class="text-xs text-slate-500 mt-1 font-medium">البرامج حسب عدد الحجوزات غير الملغاة</p>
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
        <div v-else class="text-xs text-slate-400">لا توجد حجوزات بعد.</div>

        <div v-if="!analyticsStore.trafficTrackingConnected" class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
          الزيارات ومعدل التحويل غير متاحين: لا يوجد مصدر لتتبع الزيارات مربوط بالمنظومة بعد (مثل Google Analytics).
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "analytics" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { analyticsStore, formatKwd, bookingStatusLabel } = useAdmin()
</script>
