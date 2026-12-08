<template>
  <div
    v-if="showWalletModal && selectedAgentForWallet"
    v-dialog="() => (showWalletModal = false)"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-fadeIn"
  >
    <div class="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full max-h-[92vh] overflow-y-auto">
      <div class="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-slate-100">
        <div class="min-w-0">
          <h3 class="text-lg font-extrabold text-slate-900">{{ langStore.t({ ar: 'إدارة وشحن محفظة الوكيل', en: 'Manage & top up agent wallet' }) }}</h3>
          <p class="mt-0.5 text-[13px] text-slate-500 truncate">{{ selectedAgentForWallet.companyName }}</p>
        </div>
        <button @click="showWalletModal = false" class="w-9 h-9 shrink-0 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-center transition-colors" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"><AppIcon name="close" :size="18" /></button>
      </div>

      <div class="px-6 py-5 space-y-5 text-sm">
        <div class="flex items-center justify-between gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-100">
          <span class="flex items-center gap-2 text-[13px] font-bold text-emerald-900">
            <AppIcon name="wallet" :size="17" class="text-emerald-600" />
            {{ langStore.t({ ar: 'الرصيد المتاح حالياً:', en: 'Current available balance:' }) }}
          </span>
          <span class="text-xl font-extrabold text-emerald-800 tabular">{{ formatKwd(selectedAgentForWallet.walletBalanceKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
        </div>

        <div class="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          <button
            @click="walletActionType = 'add'"
            class="flex-1 py-2 rounded-lg text-[13px] font-bold transition-colors"
            :class="walletActionType === 'add' ? 'bg-white shadow-card text-slate-900' : 'text-slate-500 hover:text-slate-800'"
          >
            + {{ langStore.t({ ar: 'إضافة رصيد (شحن)', en: 'Add credit (recharge)' }) }}
          </button>
          <button
            @click="walletActionType = 'deduct'"
            class="flex-1 py-2 rounded-lg text-[13px] font-bold transition-colors"
            :class="walletActionType === 'deduct' ? 'bg-white shadow-card text-slate-900' : 'text-slate-500 hover:text-slate-800'"
          >
            − {{ langStore.t({ ar: 'خصم رصيد (تسوية)', en: 'Deduct credit (adjustment)' }) }}
          </button>
        </div>

        <div>
          <label for="admin-dashboard-field-70" class="field-label">
            {{ walletActionType === 'add' ? langStore.t({ ar: 'المبلغ المراد إضافته (د.ك)', en: 'Amount to add (KWD)' }) : langStore.t({ ar: 'المبلغ المراد خصمه (د.ك)', en: 'Amount to deduct (KWD)' }) }}
          </label>
          <input id="admin-dashboard-field-70"
            v-model.number="walletAmountInput"
            type="number"
            min="0"
            class="field font-bold font-mono"
          />
        </div>

        <div v-if="walletActionType === 'add'" class="grid grid-cols-4 gap-1.5 -mt-2">
          <button
            v-for="amt in [100, 250, 500, 1000]"
            :key="amt"
            @click="walletAmountInput = amt"
            class="py-2 rounded-lg border text-xs font-bold bg-white border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors tabular"
          >
            +{{ amt }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}
          </button>
        </div>

        <div>
          <label for="wallet-reason" class="field-label">{{ langStore.t({ ar: 'سبب الحركة (يظهر في كشف الحساب) *', en: 'Reason (shown on the account statement) *' }) }}</label>
          <input id="wallet-reason" v-model="walletReasonInput" type="text" class="field" :placeholder="langStore.t({ ar: 'مثال: تحويل بنكي رقم 12345', en: 'e.g. Bank transfer no. 12345' })" />
        </div>
      </div>

      <div class="px-6 py-4 border-t border-slate-100 flex items-center gap-2.5">
        <button
          @click="saveWalletBalance"
          :disabled="walletSubmitting"
          class="btn-primary btn-sm flex-1"
          :class="walletSubmitting ? 'opacity-60 cursor-not-allowed' : ''"
        >
          <AppIcon v-if="walletSubmitting" name="refresh" :size="17" class="animate-spin" />
          <AppIcon v-else name="check" :size="17" />
          {{ langStore.t({ ar: 'تأكيد العملية وتحديث الرصيد', en: 'Confirm & update balance' }) }}
        </button>
        <button
          @click="showWalletModal = false"
          :disabled="walletSubmitting"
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
import { formatKwd } from '../../../utils/pricing'

const { langStore, showWalletModal, selectedAgentForWallet, walletActionType, walletAmountInput, walletReasonInput, walletSubmitting, saveWalletBalance } = useAdmin()
</script>
