<template>
  <div
    v-if="showWalletModal && selectedAgentForWallet"
    v-dialog="() => (showWalletModal = false)"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
  >
    <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-7 space-y-5">
      <div class="flex items-center justify-between pb-3 border-b border-slate-100">
        <div>
          <h3 class="text-base font-black text-slate-900">{{ langStore.t({ ar: 'إدارة وشحن محفظة الوكيل', en: 'Manage & top up agent wallet' }) }}</h3>
          <p class="text-xs text-slate-500">{{ selectedAgentForWallet.companyName }}</p>
        </div>
        <button @click="showWalletModal = false" class="text-slate-400 hover:text-slate-700 font-bold" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"><span aria-hidden="true">✕</span></button>
      </div>

      <div class="space-y-4 text-xs">
        <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
          <div class="flex items-center justify-between text-emerald-900 font-bold">
            <span>{{ langStore.t({ ar: 'الرصيد المتاح حالياً:', en: 'Current available balance:' }) }}</span>
            <span class="text-lg font-black font-display">{{ selectedAgentForWallet.walletBalanceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
          </div>
        </div>

        <div class="flex items-center gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            @click="walletActionType = 'add'"
            class="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all"
            :class="walletActionType === 'add' ? 'bg-white shadow text-slate-900' : 'text-slate-500'"
          >
            + {{ langStore.t({ ar: 'إضافة رصيد (شحن)', en: 'Add credit (recharge)' }) }}
          </button>
          <button
            @click="walletActionType = 'deduct'"
            class="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all"
            :class="walletActionType === 'deduct' ? 'bg-white shadow text-slate-900' : 'text-slate-500'"
          >
            − {{ langStore.t({ ar: 'خصم رصيد (تسوية)', en: 'Deduct credit (adjustment)' }) }}
          </button>
        </div>

        <div class="space-y-1.5">
          <label for="admin-dashboard-field-70" class="block font-bold text-slate-700">
            {{ walletActionType === 'add' ? langStore.t({ ar: 'المبلغ المراد إضافته (د.ك)', en: 'Amount to add (KWD)' }) : langStore.t({ ar: 'المبلغ المراد خصمه (د.ك)', en: 'Amount to deduct (KWD)' }) }}
          </label>
          <input id="admin-dashboard-field-70"
            v-model.number="walletAmountInput"
            type="number"
            min="0"
            class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold font-mono text-slate-900 text-sm"
          />
        </div>

        <div class="space-y-1.5">
          <label for="wallet-reason" class="block font-bold text-slate-700">{{ langStore.t({ ar: 'سبب الحركة (يظهر في كشف الحساب) *', en: 'Reason (shown on the account statement) *' }) }}</label>
          <input id="wallet-reason" v-model="walletReasonInput" type="text" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" :placeholder="langStore.t({ ar: 'مثال: تحويل بنكي رقم 12345', en: 'e.g. Bank transfer no. 12345' })" />
        </div>

        <div v-if="walletActionType === 'add'" class="grid grid-cols-4 gap-1.5">
          <button
            v-for="amt in [100, 250, 500, 1000]"
            :key="amt"
            @click="walletAmountInput = amt"
            class="py-1.5 rounded-lg border text-xs font-bold bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            +{{ amt }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}
          </button>
        </div>

        <div class="pt-2 flex items-center gap-2">
          <button
            @click="saveWalletBalance"
            class="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-md"
          >
            {{ langStore.t({ ar: 'تأكيد العملية وتحديث الرصيد ✓', en: 'Confirm & update balance ✓' }) }}
          </button>
          <button
            @click="showWalletModal = false"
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

const { langStore, showWalletModal, selectedAgentForWallet, walletActionType, walletAmountInput, walletReasonInput, saveWalletBalance } = useAdmin()
</script>
