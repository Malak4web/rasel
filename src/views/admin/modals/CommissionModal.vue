<template>
  <div
    v-if="showCommissionModal && selectedAgentForCommission"
    v-dialog="() => (showCommissionModal = false)"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-fadeIn"
  >
    <div class="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full max-h-[92vh] overflow-y-auto">
      <div class="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-slate-100">
        <div class="min-w-0">
          <h3 class="text-lg font-extrabold text-slate-900">
            {{ commissionApproveMode
              ? langStore.t({ ar: 'اعتماد الوكيل وتخصيص النسبة', en: 'Approve agent & set custom rate' })
              : langStore.t({ ar: 'تعديل النسبة الخاصة بالوكيل / العميل', en: 'Edit agent / customer rate' }) }}
          </h3>
          <p class="mt-0.5 text-[13px] text-slate-500 truncate">{{ selectedAgentForCommission.companyName }}</p>
        </div>
        <button @click="showCommissionModal = false" class="w-9 h-9 shrink-0 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-center transition-colors" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"><AppIcon name="close" :size="18" /></button>
      </div>

      <div class="px-6 py-5 space-y-5 text-sm">
        <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div class="flex items-center justify-between gap-3 text-slate-700 font-bold text-[13px]">
            <span>{{ langStore.t({ ar: 'نسبة الخصم / العمولة الحالية:', en: 'Current discount / commission rate:' }) }}</span>
            <span class="text-xl font-extrabold text-amber-700 tabular">{{ selectedAgentForCommission.commissionRate }}%</span>
          </div>
          <p class="mt-1.5 text-xs text-slate-500 leading-relaxed">
            {{ commissionApproveMode
              ? langStore.t({ ar: 'سيتم اعتماد وتفعيل حساب الوكيل فوراً وتطبيق النسبة المخصصة على جميع حجوزاته وأسعاره الصافية.', en: 'This will immediately approve and activate the agent account with the custom rate applied to all their bookings.' })
              : langStore.t({ ar: 'سيتم تطبيق النسبة الجديدة فوراً على جميع الحجوزات والأسعار الصافية لهذا الوكيل في حسابه وبوابة B2B.', en: 'The new rate applies immediately to all bookings and net prices for this agent, in their account and the B2B portal.' }) }}
          </p>
        </div>

        <div v-if="commissionApproveMode && b2bStore.tiers.length > 0">
          <label for="commission-modal-tier" class="field-label">{{ langStore.t({ ar: 'فئة الاعتماد (اختياري)', en: 'Partner tier (optional)' }) }}</label>
          <select id="commission-modal-tier" v-model="tempCommissionTier" class="field font-bold">
            <option value="Custom">{{ langStore.t({ ar: 'مخصص (Custom)', en: 'Custom' }) }}</option>
            <option v-for="t in b2bStore.tiers" :key="t.id" :value="t.name">
              {{ langStore.t({ ar: t.labelAr, en: t.labelEn }) }} ({{ t.commissionRate }}%)
            </option>
          </select>
        </div>

        <div>
          <label for="admin-dashboard-field-69" class="field-label">{{ langStore.t({ ar: 'حدد النسبة الجديدة (%)', en: 'Set new rate (%)' }) }}</label>
          <div class="flex items-center gap-3">
            <input id="admin-dashboard-field-69"
              v-model.number="tempCommissionRate"
              type="number"
              min="1"
              max="60"
              step="0.5"
              class="field !w-28 font-extrabold font-mono text-center"
            />
            <input
              v-model.number="tempCommissionRate"
              type="range"
              min="1"
              max="60"
              step="0.5"
              class="flex-1 accent-amber-500"
            />
          </div>
        </div>

        <div>
          <span class="block text-xs font-bold text-slate-500 mb-1.5">{{ langStore.t({ ar: 'خيارات سريعة جاهزة:', en: 'Quick presets:' }) }}</span>
          <div class="grid grid-cols-4 gap-1.5">
            <button
              v-for="r in [10, 12, 15, 18, 20, 22, 25, 30]"
              :key="r"
              type="button"
              @click="tempCommissionRate = r"
              class="py-2 rounded-lg border text-[13px] font-bold transition-colors tabular"
              :class="tempCommissionRate === r ? 'bg-amber-400 text-slate-900 border-amber-400' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'"
            >
              {{ r }}%
            </button>
          </div>
        </div>
      </div>

      <div class="px-6 py-4 border-t border-slate-100 flex items-center gap-2.5">
        <button
          @click="saveCommissionRate"
          :disabled="commissionSubmitting"
          class="btn-primary btn-sm flex-1 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <AppIcon v-if="commissionSubmitting" name="refresh" :size="17" class="animate-spin" />
          <AppIcon v-else name="check" :size="17" />
          {{ commissionApproveMode
            ? langStore.t({ ar: 'اعتماد الوكيل وتطبيق النسبة', en: 'Approve agent & apply rate' })
            : langStore.t({ ar: 'حفظ وتطبيق النسبة فورياً', en: 'Save & apply rate now' }) }}
        </button>
        <button
          @click="showCommissionModal = false"
          :disabled="commissionSubmitting"
          class="btn-secondary btn-sm"
        >
          {{ langStore.t({ ar: 'إلغاء', en: 'Cancel' }) }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
// Admin modal (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, b2bStore, showCommissionModal, selectedAgentForCommission, tempCommissionRate, commissionApproveMode, tempCommissionTier, commissionSubmitting, saveCommissionRate } = useAdmin()
</script>
