import { ref } from 'vue'
import { tr } from '../../../i18n'

// Admin dashboard: feedback (split out of AdminDashboardView.vue)
export function useAdminFeedback(ctx) {
  const { notifyStore } = ctx

  // ==========================================
  // LUXURY CONFIRMATION DIALOG (بدل confirm المتصفح)
  // ==========================================
  const confirmDialog = ref({
    show: false,
    title: '',
    message: '',
    action: null
  })

  // Shows the server's answer: success message, or the real error (never a fake "saved").
  const report = (result, successMessage, title, type = 'success') => {
    if (result?.success) {
      notifyStore.notify(successMessage, type, 3500, title)
      return true
    }
    notifyStore.notify(result?.message || tr('تعذر تنفيذ العملية.', 'The operation could not be completed.'), 'error', 5000, title)
    return false
  }

  const enOr = (d, key, fallback) => {
    const v = d.en?.[key]
    return typeof v === 'string' && v.trim() !== '' ? v : fallback
  }

  const triggerDeleteConfirm = (title, message, callback) => {
    confirmDialog.value = {
      show: true,
      title,
      message,
      action: callback
    }
  }

  const confirmBusy = ref(false)

  const executeConfirmAction = async () => {
    if (confirmBusy.value) return
    confirmBusy.value = true
    try {
      if (confirmDialog.value.action) {
        const result = await confirmDialog.value.action()
        // Callbacks that already notify themselves return nothing
        if (result !== undefined) report(result, tr('تم حذف السجل من النظام', 'The record was deleted from the system'), tr('تأكيد الحذف', 'Delete confirmed'), 'warning')
      }
      confirmDialog.value.show = false
    } finally {
      confirmBusy.value = false
    }
  }

  return { confirmDialog, confirmBusy, report, enOr, triggerDeleteConfirm, executeConfirmAction }
}
