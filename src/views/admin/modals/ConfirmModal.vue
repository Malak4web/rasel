<template>
  <div
    v-if="confirmDialog.show"
    v-dialog="() => (confirmDialog.show = false)"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
  >
    <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 text-center space-y-4">
      <div class="w-16 h-16 mx-auto rounded-2xl bg-red-100 text-red-600 border border-red-200 flex items-center justify-center text-2xl shadow-inner">
        🗑️
      </div>

      <div class="space-y-1">
        <h3 class="text-base font-black text-slate-900">{{ confirmDialog.title }}</h3>
        <p class="text-xs text-slate-600 leading-relaxed">{{ confirmDialog.message }}</p>
      </div>

      <div class="pt-2 flex items-center gap-2">
        <button
          @click="executeConfirmAction"
          class="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md"
        >
          {{ langStore.t({ ar: 'تأكيد الحذف', en: 'Confirm delete' }) }}
        </button>
        <button
          @click="confirmDialog.show = false"
          class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
        >
          {{ langStore.t({ ar: 'تراجع', en: 'Cancel' }) }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
// Admin modal (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, confirmDialog, executeConfirmAction } = useAdmin()
</script>
