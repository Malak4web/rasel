<template>
  <div
    v-if="showCommissionModal && selectedAgentForCommission"
    v-dialog="() => (showCommissionModal = false)"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
  >
    <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-7 space-y-5">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 class="text-base font-black text-slate-900">{{ langStore.t({ ar: 'تعديل النسبة الخاصة بالوكيل / العميل', en: 'Edit agent / customer rate' }) }}</h3>
          <p class="text-xs text-slate-500">{{ selectedAgentForCommission.companyName }}</p>
        </div>
        <button @click="showCommissionModal = false" class="text-slate-400 hover:text-slate-700 font-bold" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"><span aria-hidden="true">✕</span></button>
      </div>

      <div class="space-y-4 text-xs">
        <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
          <div class="flex items-center justify-between text-amber-900 font-bold">
            <span>{{ langStore.t({ ar: 'نسبة الخصم / العمولة الحالية:', en: 'Current discount / commission rate:' }) }}</span>
            <span class="text-lg font-black font-mono">{{ selectedAgentForCommission.commissionRate }}%</span>
          </div>
          <p class="text-[11px] text-amber-800 leading-relaxed font-medium">
            {{ langStore.t({ ar: 'سيتم تطبيق النسبة الجديدة فوراً على جميع الحجوزات والأسعار الصافية لهذا الوكيل في حسابه وبوابة B2B.', en: 'The new rate applies immediately to all bookings and net prices for this agent, in their account and the B2B portal.' }) }}
          </p>
        </div>

        <div class="space-y-2">
          <label for="admin-dashboard-field-69" class="block font-bold text-slate-700">{{ langStore.t({ ar: 'حدد النسبة الجديدة (%)', en: 'Set new rate (%)' }) }}</label>
          <div class="flex items-center gap-3">
            <input id="admin-dashboard-field-69"
              v-model.number="tempCommissionRate"
              type="number"
              min="1"
              max="50"
              class="w-28 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-black text-slate-900 font-mono text-base text-center"
            />
            <input
              v-model.number="tempCommissionRate"
              type="range"
              min="5"
              max="35"
              class="flex-1 accent-amber-500"
            />
          </div>
        </div>

        <div class="space-y-1.5">
          <span class="block text-[11px] font-bold text-slate-500">{{ langStore.t({ ar: 'خيارات سريعة جاهزة:', en: 'Quick presets:' }) }}</span>
          <div class="grid grid-cols-4 gap-1.5">
            <button
              v-for="r in [10, 12, 15, 18, 20, 22, 25, 30]"
              :key="r"
              @click="tempCommissionRate = r"
              class="py-1.5 rounded-lg border text-xs font-bold transition-all"
              :class="tempCommissionRate === r ? 'bg-amber-400 text-slate-950 border-amber-400 font-black' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'"
            >
              {{ r }}%
            </button>
          </div>
        </div>

        <div class="pt-2 flex items-center gap-2">
          <button
            @click="saveCommissionRate"
            class="flex-1 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md"
          >
            {{ langStore.t({ ar: 'حفظ وتطبيق النسبة فورياً ✓', en: 'Save & apply rate now ✓' }) }}
          </button>
          <button
            @click="showCommissionModal = false"
            class="px-4 py-3 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
          >
            {{ langStore.t({ ar: 'إلغاء', en: 'Cancel' }) }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Admin modal (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, showCommissionModal, selectedAgentForCommission, tempCommissionRate, saveCommissionRate } = useAdmin()
</script>
