<template>
  <div
    v-if="confirmDialog.show"
    v-dialog="() => (confirmDialog.show = false)"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-fadeIn"
  >
    <div class="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6">
      <div class="flex items-start gap-4">
        <div class="w-11 h-11 shrink-0 rounded-full bg-red-50 text-red-600 flex items-center justify-center" aria-hidden="true">
          <AppIcon name="trash" :size="20" />
        </div>

        <div class="min-w-0 pt-0.5">
          <h3 class="text-lg font-extrabold text-slate-900">{{ confirmDialog.title }}</h3>
          <p class="mt-1.5 text-sm text-slate-600 leading-relaxed">{{ confirmDialog.message }}</p>
        </div>
      </div>

      <div class="mt-6 flex items-center justify-end gap-2.5">
        <button
          @click="confirmDialog.show = false"
          class="btn-secondary btn-sm"
        >
          {{ langStore.t({ ar: 'تراجع', en: 'Cancel' }) }}
        </button>
        <button
          @click="executeConfirmAction"
          :disabled="confirmBusy"
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 px-4 py-2.5 text-sm font-bold text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <AppIcon v-if="confirmBusy" name="refresh" :size="16" class="animate-spin" />
          <AppIcon v-else name="trash" :size="16" />
          {{ langStore.t({ ar: 'تأكيد الحذف', en: 'Confirm delete' }) }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
// Admin modal (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, confirmDialog, confirmBusy, executeConfirmAction } = useAdmin()
</script>
