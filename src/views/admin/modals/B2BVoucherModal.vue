<template>
  <div
    v-dialog="() => (showB2BVoucherModal = false)"
    v-if="showB2BVoucherModal && selectedB2BVoucher"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-fadeIn"
  >
    <div class="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl max-h-[92vh] overflow-y-auto border border-slate-200 text-slate-900 printable-voucher">
      <div class="flex items-center justify-between gap-4 px-6 sm:px-8 pt-6 pb-5 border-b border-slate-100">
        <div class="flex items-center gap-3 min-w-0">
          <img src="/logo-on-light.png" alt="Raseel Travels" class="h-9 w-auto object-contain shrink-0" />
          <div class="min-w-0">
            <h3 class="text-sm font-extrabold text-slate-900">{{ langStore.t({ ar: 'شركة رسيل للسياحة والسفر • الكويت', en: 'Raseel Travel & Tourism • Kuwait' }) }}</h3>
            <div class="text-xs text-slate-500">{{ langStore.t({ ar: 'قسيمة حجز سياحي وفاتورة رسمية معتمدة لوكلاء B2B', en: 'Official booking voucher & certified invoice for B2B agents' }) }}</div>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            @click="printB2BVoucher"
            class="btn-secondary btn-sm no-print"
          >
            <AppIcon name="print" :size="16" />
            {{ langStore.t({ ar: 'طباعة القسيمة', en: 'Print voucher' }) }}
          </button>
          <button @click="showB2BVoucherModal = false" class="w-9 h-9 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-center transition-colors no-print" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"><AppIcon name="close" :size="18" /></button>
        </div>
      </div>

      <div class="px-6 sm:px-8 py-6 space-y-5 text-sm">
        <div class="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'رقم القسيمة / المرجع', en: 'Voucher no. / Reference' }) }}</div>
            <div class="mt-0.5 text-xl font-extrabold text-amber-700 font-mono">{{ selectedB2BVoucher.id }}</div>
          </div>
          <div class="text-end">
            <div class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'الوكالة الشريكة', en: 'Partner agency' }) }}</div>
            <div class="mt-0.5 font-bold text-slate-900">{{ selectedB2BVoucher.agentCompany }} ({{ selectedB2BVoucher.agentId }})</div>
          </div>
        </div>

        <dl class="grid grid-cols-2 gap-x-6 gap-y-4">
          <div>
            <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'البرنامج السياحي', en: 'Travel package' }) }}</dt>
            <dd class="mt-0.5 font-bold text-slate-900">{{ selectedB2BVoucher.packageName }}</dd>
          </div>
          <div>
            <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'المسافر الرئيسي', en: 'Lead passenger' }) }}</dt>
            <dd class="mt-0.5 font-bold text-slate-900">{{ selectedB2BVoucher.leadPassenger }}</dd>
          </div>
          <div>
            <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'عدد المسافرين', en: 'Number of travelers' }) }}</dt>
            <dd class="mt-0.5 font-bold text-slate-900 tabular">{{ selectedB2BVoucher.passengersCount }} {{ langStore.t({ ar: 'أفراد', en: 'pax' }) }}</dd>
          </div>
          <div>
            <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'تاريخ الرحلة', en: 'Travel date' }) }}</dt>
            <dd class="mt-0.5 font-bold text-slate-900 tabular">{{ selectedB2BVoucher.travelDate }}</dd>
          </div>
        </dl>

        <div class="rounded-xl border border-slate-200 divide-y divide-slate-100">
          <div class="flex justify-between gap-3 px-4 py-3 text-slate-600">
            <span>{{ langStore.t({ ar: 'سعر البيع الرسمي للجمهور:', en: 'Official public price:' }) }}</span>
            <span class="font-bold tabular">{{ formatKwd(selectedB2BVoucher.regularTotalKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
          </div>
          <div class="flex justify-between gap-3 px-4 py-3 bg-slate-50 text-slate-900 font-bold">
            <span>{{ langStore.t({ ar: 'صافي الوكيل المستحق:', en: 'Agent net due:' }) }}</span>
            <span class="text-lg font-extrabold text-amber-700 tabular">{{ formatKwd(selectedB2BVoucher.agentNetTotalKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
          </div>
          <div class="flex justify-between gap-3 px-4 py-3 text-emerald-700 font-bold">
            <span>{{ langStore.t({ ar: 'ربح الوكالة المحقق:', en: 'Agency profit earned:' }) }}</span>
            <span class="tabular">+{{ formatKwd(selectedB2BVoucher.agentProfitKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
          </div>
          <div class="flex flex-wrap justify-between gap-3 px-4 py-3 text-[13px] font-bold text-slate-900">
            <span>{{ langStore.t({ ar: 'حالة الحجز والسداد:', en: 'Booking & payment status:' }) }}</span>
            <span
              class="rounded-full px-2.5 py-0.5 text-xs font-bold"
              :class="selectedB2BVoucher.status === 'cancelled' ? 'bg-red-50 text-red-700' : (selectedB2BVoucher.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700')"
            >{{ bookingStatusLabel(selectedB2BVoucher.status) }} • {{ selectedB2BVoucher.paymentStatus }}</span>
          </div>
        </div>

        <p class="flex items-start gap-2 text-xs text-slate-500 leading-relaxed">
          <AppIcon name="shield" :size="16" class="text-emerald-600 shrink-0 mt-px" />
          <span>{{ langStore.t({ ar: 'هذه القسيمة رسمية ومعتمدة من شركة رسيل للسياحة والسفر بدولة الكويت.', en: 'This voucher is official and certified by Raseel Travel & Tourism, State of Kuwait.' }) }}</span>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
// Admin modal (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'
import { formatKwd } from '../../../utils/pricing'

const { langStore, selectedB2BVoucher, showB2BVoucherModal, printB2BVoucher, bookingStatusLabel } = useAdmin()
</script>
