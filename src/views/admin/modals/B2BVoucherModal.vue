<template>
  <div
    v-dialog="() => (showB2BVoucherModal = false)"
    v-if="showB2BVoucherModal && selectedB2BVoucher"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
  >
    <div class="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto space-y-6 border border-slate-200 text-slate-900 printable-voucher">
      <div class="flex items-center justify-between pb-4 border-b border-slate-100">
        <div class="flex items-center gap-3">
          <div class="h-10 px-2 py-0.5 bg-slate-950 rounded-xl border border-amber-400 flex items-center">
            <img src="/logo.png" alt="Raseel Travels" class="h-6 w-auto object-contain" />
          </div>
          <div>
            <div class="text-xs font-black text-amber-700">{{ langStore.t({ ar: 'شركة رسيل للسياحة والسفر • الكويت', en: 'Raseel Travel & Tourism • Kuwait' }) }}</div>
            <div class="text-[10px] text-slate-500">{{ langStore.t({ ar: 'قسيمة حجز سياحي وفاتورة رسمية معتمدة لوكلاء B2B', en: 'Official booking voucher & certified invoice for B2B agents' }) }}</div>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <button
            @click="printB2BVoucher"
            class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors no-print"
          >
            {{ langStore.t({ ar: 'طباعة القسيمة 🖨️', en: 'Print voucher 🖨️' }) }}
          </button>
          <button @click="showB2BVoucherModal = false" class="text-slate-400 hover:text-slate-700 font-bold text-sm no-print" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"><span aria-hidden="true">✕</span></button>
        </div>
      </div>

      <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-5 text-xs">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <div class="text-slate-400 text-[10px]">{{ langStore.t({ ar: 'رقم القسيمة / المرجع', en: 'Voucher no. / Reference' }) }}</div>
            <div class="text-base font-black text-amber-700 font-mono">{{ selectedB2BVoucher.id }}</div>
          </div>
          <div class="text-left">
            <div class="text-slate-400 text-[10px]">{{ langStore.t({ ar: 'الوكالة الشريكة', en: 'Partner agency' }) }}</div>
            <div class="font-bold text-slate-800">{{ selectedB2BVoucher.agentCompany }} ({{ selectedB2BVoucher.agentId }})</div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <div class="text-slate-400 text-[10px]">{{ langStore.t({ ar: 'البرنامج السياحي', en: 'Travel package' }) }}</div>
            <div class="font-bold text-slate-900 text-sm">{{ selectedB2BVoucher.packageName }}</div>
          </div>
          <div>
            <div class="text-slate-400 text-[10px]">{{ langStore.t({ ar: 'المسافر الرئيسي', en: 'Lead passenger' }) }}</div>
            <div class="font-bold text-slate-900 text-sm">{{ selectedB2BVoucher.leadPassenger }}</div>
          </div>
          <div>
            <div class="text-slate-400 text-[10px]">{{ langStore.t({ ar: 'عدد المسافرين', en: 'Number of travelers' }) }}</div>
            <div class="font-bold text-slate-800">{{ selectedB2BVoucher.passengersCount }} {{ langStore.t({ ar: 'أفراد', en: 'pax' }) }}</div>
          </div>
          <div>
            <div class="text-slate-400 text-[10px]">{{ langStore.t({ ar: 'تاريخ الرحلة', en: 'Travel date' }) }}</div>
            <div class="font-bold text-slate-800">{{ selectedB2BVoucher.travelDate }}</div>
          </div>
        </div>

        <div class="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
          <div class="flex justify-between text-slate-600">
            <span>{{ langStore.t({ ar: 'سعر البيع الرسمي للجمهور:', en: 'Official public price:' }) }}</span>
            <span class="font-bold">{{ selectedB2BVoucher.regularTotalKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
          </div>
          <div class="flex justify-between text-emerald-700 font-bold">
            <span>{{ langStore.t({ ar: 'صافي الوكيل المستحق:', en: 'Agent net due:' }) }}</span>
            <span>{{ selectedB2BVoucher.agentNetTotalKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
          </div>
          <div class="flex justify-between text-amber-800 font-bold">
            <span>{{ langStore.t({ ar: 'ربح الوكالة المحقق:', en: 'Agency profit earned:' }) }}</span>
            <span>+{{ selectedB2BVoucher.agentProfitKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
          </div>
          <div class="pt-2 border-t border-slate-100 flex justify-between text-xs font-black text-slate-900">
            <span>{{ langStore.t({ ar: 'حالة الحجز والسداد:', en: 'Booking & payment status:' }) }}</span>
            <span class="text-emerald-700">{{ bookingStatusLabel(selectedB2BVoucher.status) }} • {{ selectedB2BVoucher.paymentStatus }}</span>
          </div>
        </div>
      </div>

      <div class="p-3.5 rounded-xl bg-amber-50 text-amber-900 text-[11px] leading-relaxed border border-amber-200">
        ✓ {{ langStore.t({ ar: 'هذه القسيمة رسمية ومعتمدة من شركة رسيل للسياحة والسفر بدولة الكويت.', en: 'This voucher is official and certified by Raseel Travel & Tourism, State of Kuwait.' }) }}
      </div>
    </div>
  </div>
</template>

<script setup>
// Admin modal (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, selectedB2BVoucher, showB2BVoucherModal, printB2BVoucher, bookingStatusLabel } = useAdmin()
</script>
