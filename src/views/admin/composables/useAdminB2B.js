import { ref, computed, watch } from 'vue'
import { agentStatusLabel } from '../../../utils/statuses'

// Admin dashboard: b2b (split out of AdminDashboardView.vue)
export function useAdminB2B(ctx) {
  const { b2bStore, authStore, notifyStore, triggerDeleteConfirm, activeTab } = ctx

  // B2B Partners & Customers Control State
  const b2bSearchQuery = ref('')

  const b2bStatusFilter = ref('الكل')

  const showCommissionModal = ref(false)

  const selectedAgentForCommission = ref(null)

  const tempCommissionRate = ref(15)

  const showWalletModal = ref(false)

  const selectedAgentForWallet = ref(null)

  const walletActionType = ref('add')

  const walletAmountInput = ref(250)

  const walletReasonInput = ref('')

  const pendingAgents = computed(() => {
    return b2bStore.registeredAgents.filter(a => a.status === 'pending')
  })

  const approveAgentHandler = async (agentId, tier, commissionRate) => {
    const result = await b2bStore.updateAgentTier(agentId, tier, commissionRate)
    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, 'بوابة الوكلاء B2B')
      return
    }
    notifyStore.notify(`تم اعتماد الوكيل بنجاح وترقيته إلى ${tier} بنسبة ${commissionRate}%`, 'success', 4000, 'بوابة الوكلاء B2B')
  }

  // B2B Full Admin Management Handlers
  const filteredAgents = computed(() => {
    return b2bStore.registeredAgents.filter(a => {
      if (b2bStatusFilter.value !== 'الكل') {
        if (b2bStatusFilter.value === 'approved' && a.status !== 'approved') return false
        if (b2bStatusFilter.value === 'pending' && a.status !== 'pending') return false
        if (b2bStatusFilter.value === 'suspended' && a.status !== 'suspended' && a.status !== 'rejected') return false
      }
      if (b2bSearchQuery.value) {
        const q = b2bSearchQuery.value.toLowerCase()
        const matchName = a.companyName?.toLowerCase().includes(q)
        const matchPerson = a.contactPerson?.toLowerCase().includes(q)
        const matchPhone = a.phone?.includes(q)
        const matchLicense = a.licenseNumber?.toLowerCase().includes(q)
        const matchId = a.id?.toLowerCase().includes(q)
        return matchName || matchPerson || matchPhone || matchLicense || matchId
      }
      return true
    })
  })

  const openCommissionModal = (agent) => {
    selectedAgentForCommission.value = agent
    tempCommissionRate.value = agent.commissionRate || 15
    showCommissionModal.value = true
  }

  const saveCommissionRate = async () => {
    if (selectedAgentForCommission.value) {
      const result = await b2bStore.adjustCommissionRate(selectedAgentForCommission.value.id, tempCommissionRate.value)
      if (!result.success) {
        notifyStore.notify(result.message, 'error', 5000, 'التحكم في النسب')
        return
      }
      notifyStore.notify(`تم تحديث النسبة المخصصة لـ (${selectedAgentForCommission.value.companyName}) إلى ${tempCommissionRate.value}% بنجاح`, 'success', 3500, 'التحكم في النسب')
    }
    showCommissionModal.value = false
  }

  const openWalletModal = (agent) => {
    selectedAgentForWallet.value = agent
    walletActionType.value = 'add'
    walletAmountInput.value = 250
    showWalletModal.value = true
  }

  const saveWalletBalance = async () => {
    const agent = selectedAgentForWallet.value
    if (!agent) return
    const amount = Number(walletAmountInput.value)
    if (!(amount > 0)) {
      notifyStore.notify('أدخل مبلغاً أكبر من صفر', 'warning', 3500, 'رصيد المحفظة')
      return
    }
    if (!walletReasonInput.value.trim()) {
      notifyStore.notify('سبب الحركة مطلوب لكشف الحساب', 'warning', 3500, 'رصيد المحفظة')
      return
    }
    const result = await b2bStore.adjustWallet(agent.id, {
      type: walletActionType.value === 'add' ? 'credit' : 'debit',
      amount,
      description: walletReasonInput.value.trim()
    })
    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, 'رصيد المحفظة')
      return
    }
    notifyStore.notify(`تم تسجيل الحركة. الرصيد الحالي للوكيل (${agent.companyName}): ${result.balance} د.ك`, 'success', 4000, 'رصيد المحفظة')
    walletReasonInput.value = ''
    showWalletModal.value = false
  }

  const agentDocuments = ref({})

  const loadAgentDocuments = async (agent) => {
    const result = await b2bStore.fetchAgentDocuments(agent.id)
    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, 'مستندات الوكالة')
      return
    }
    agentDocuments.value = { ...agentDocuments.value, [agent.id]: result.documents }
  }

  const downloadDocument = async (doc) => {
    const result = await b2bStore.downloadAgentDocument(doc)
    if (!result.success) notifyStore.notify(result.message, 'error', 5000, 'مستندات الوكالة')
  }

  const pendingTopups = computed(() => b2bStore.topupRequests.filter(r => r.status === 'pending'))

  const reviewTopupHandler = async (request, approve) => {
    const result = await b2bStore.reviewTopup(request.id, approve)
    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, 'طلبات الشحن')
      return
    }
    notifyStore.notify(
      approve ? `تم اعتماد شحن ${request.amount_kwd} د.ك لـ ${request.company_name} وإضافته لكشف الحساب` : `تم رفض طلب الشحن (${request.transfer_reference})`,
      approve ? 'success' : 'info', 4000, 'طلبات الشحن'
    )
  }

  const changeAgentStatus = async (agentId, status) => {
    const result = await b2bStore.updateAgentStatus(agentId, status)
    notifyStore.notify(result.success ? `تم تحديث حالة الحساب إلى (${agentStatusLabel(status)})` : result.message, result.success ? 'success' : 'error', 3500, 'حالة الحساب')
  }

  const deleteAgentHandler = (agent) => {
    triggerDeleteConfirm(
      `حذف حساب (${agent.companyName})`,
      `هل أنت متأكد من رغبتك في حذف هذا الحساب نهائياً من النظام؟ لا يمكن التراجع عن هذه الخطوة.`,
      async () => {
        const result = await b2bStore.deleteAgent(agent.id)
        notifyStore.notify(result.success ? `تم حذف حساب (${agent.companyName}) من المنظومة بنجاح` : result.message, result.success ? 'info' : 'error', 4000)
      }
    )
  }

  watch(activeTab, (tab) => {
    if (tab === 'b2b' && authStore.can('b2b.manage')) b2bStore.fetchTopupRequests({ admin: true, status: 'pending' })
  }, { immediate: true })

  return { b2bSearchQuery, b2bStatusFilter, showCommissionModal, selectedAgentForCommission, tempCommissionRate, showWalletModal, selectedAgentForWallet, walletActionType, walletAmountInput, walletReasonInput, pendingAgents, approveAgentHandler, filteredAgents, openCommissionModal, saveCommissionRate, openWalletModal, saveWalletBalance, agentDocuments, loadAgentDocuments, downloadDocument, pendingTopups, reviewTopupHandler, changeAgentStatus, deleteAgentHandler }
}
