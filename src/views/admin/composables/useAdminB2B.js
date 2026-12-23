import { ref, computed, watch } from 'vue'
import { agentStatusLabel } from '../../../utils/statuses'
import { tr } from '../../../i18n'

// Admin dashboard: b2b (split out of AdminDashboardView.vue)
export function useAdminB2B(ctx) {
  const { b2bStore, authStore, notifyStore, triggerDeleteConfirm, activeTab } = ctx

  // B2B Partners & Customers Control State
  const b2bSearchQuery = ref('')

  const b2bStatusFilter = ref('الكل')

  const showCommissionModal = ref(false)

  const selectedAgentForCommission = ref(null)

  const tempCommissionRate = ref(15)

  const commissionApproveMode = ref(false)

  const tempCommissionTier = ref('')

  const commissionSubmitting = ref(false)

  const showWalletModal = ref(false)

  const selectedAgentForWallet = ref(null)

  const walletActionType = ref('add')

  const walletAmountInput = ref(250)

  const walletReasonInput = ref('')
  const walletSubmitting = ref(false)
  const topupReviewingId = ref(null)

  const pendingAgents = computed(() => {
    return b2bStore.registeredAgents.filter(a => a.status === 'pending')
  })

  const approveAgentHandler = async (agentId, tier, commissionRate) => {
    const result = await b2bStore.updateAgentTier(agentId, tier, commissionRate)
    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, tr('بوابة الوكلاء B2B', 'B2B Agents Portal'))
      return
    }
    notifyStore.notify(tr(`تم اعتماد الوكيل بنجاح وترقيته إلى ${tier} بنسبة ${commissionRate}%`, `Agent approved and upgraded to ${tier} at ${commissionRate}%`), 'success', 4000, tr('بوابة الوكلاء B2B', 'B2B Agents Portal'))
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

  const activeTiers = computed(() => b2bStore.tiers.filter(t => t.active))

  const openCommissionModal = (agent, options = {}) => {
    selectedAgentForCommission.value = agent
    tempCommissionRate.value = Number(agent.commissionRate ?? 15)
    commissionApproveMode.value = Boolean(options.approve)
    tempCommissionTier.value = options.approve
      ? (agent.tier && agent.tier !== 'Standard' ? agent.tier : 'Custom')
      : (agent.tier || '')
    showCommissionModal.value = true
  }

  const saveCommissionRate = async () => {
    if (commissionSubmitting.value || !selectedAgentForCommission.value) return
    const rate = Number(tempCommissionRate.value)
    if (Number.isNaN(rate) || rate < 1 || rate > 60) {
      notifyStore.notify(tr('يرجى إدخال نسبة صحيحة بين 1% و 60%', 'Please enter a valid rate between 1% and 60%'), 'warning', 3500, tr('التحكم في النسب', 'Commission Control'))
      return
    }
    commissionSubmitting.value = true
    try {
      const agent = selectedAgentForCommission.value
      const options = commissionApproveMode.value
        ? { approve: true, tier: tempCommissionTier.value || 'Custom' }
        : {}
      const result = await b2bStore.adjustCommissionRate(agent.id, rate, options)
      if (!result.success) {
        notifyStore.notify(result.message, 'error', 5000, tr('التحكم في النسب', 'Commission Control'))
        return
      }
      if (commissionApproveMode.value) {
        notifyStore.notify(
          tr(`تم اعتماد الوكيل (${agent.companyName}) وتخصيص نسبة ${rate}% له بنجاح`, `Agent (${agent.companyName}) approved with custom rate ${rate}%`),
          'success',
          4000,
          tr('بوابة الوكلاء B2B', 'B2B Agents Portal')
        )
      } else {
        notifyStore.notify(
          tr(`تم تحديث النسبة المخصصة لـ (${agent.companyName}) إلى ${rate}% بنجاح`, `Custom rate for (${agent.companyName}) updated to ${rate}%`),
          'success',
          3500,
          tr('التحكم في النسب', 'Commission Control')
        )
      }
      showCommissionModal.value = false
    } finally {
      commissionSubmitting.value = false
    }
  }

  const deleteTierHandler = (tier) => {
    triggerDeleteConfirm(
      tr(`حذف برنامج الاعتماد (${tier.labelAr || tier.name})`, `Delete tier (${tier.labelEn || tier.name})`),
      tr(`هل أنت متأكد من حذف هذا البرنامج؟ لا يمكن حذفه إذا كان مرتبطاً بوكلاء حاليين.`, `Are you sure you want to delete this tier? It cannot be deleted while agents are assigned to it.`),
      async () => {
        const result = await b2bStore.deleteTier(tier.id)
        notifyStore.notify(
          result.success
            ? tr(`تم حذف برنامج الاعتماد (${tier.labelAr || tier.name}) بنجاح`, `Tier (${tier.labelEn || tier.name}) deleted successfully`)
            : result.message,
          result.success ? 'info' : 'error',
          4000,
          tr('برامج الاعتمادات والنسب', 'Commission Tiers')
        )
      }
    )
  }

  const openWalletModal = (agent) => {
    selectedAgentForWallet.value = agent
    walletActionType.value = 'add'
    walletAmountInput.value = 250
    walletReasonInput.value = ''
    showWalletModal.value = true
  }

  const saveWalletBalance = async () => {
    if (walletSubmitting.value) return
    const agent = selectedAgentForWallet.value
    if (!agent) return
    const amount = Number(walletAmountInput.value)
    if (!(amount > 0)) {
      notifyStore.notify(tr('أدخل مبلغاً أكبر من صفر', 'Enter an amount greater than zero'), 'warning', 3500, tr('رصيد المحفظة', 'Wallet Balance'))
      return
    }
    if (!walletReasonInput.value.trim()) {
      notifyStore.notify(tr('سبب الحركة مطلوب لكشف الحساب', 'A reason is required for the account statement'), 'warning', 3500, tr('رصيد المحفظة', 'Wallet Balance'))
      return
    }
    walletSubmitting.value = true
    try {
      const result = await b2bStore.adjustWallet(agent.id, {
        type: walletActionType.value === 'add' ? 'credit' : 'debit',
        amount,
        description: walletReasonInput.value.trim()
      })
      if (!result.success) {
        notifyStore.notify(result.message, 'error', 5000, tr('رصيد المحفظة', 'Wallet Balance'))
        return
      }
      notifyStore.notify(tr(`تم تسجيل الحركة. الرصيد الحالي للوكيل (${agent.companyName}): ${result.balance} د.ك`, `Transaction recorded. Current balance for (${agent.companyName}): ${result.balance} KWD`), 'success', 4000, tr('رصيد المحفظة', 'Wallet Balance'))
      walletReasonInput.value = ''
      showWalletModal.value = false
    } finally {
      walletSubmitting.value = false
    }
  }

  const agentDocuments = ref({})

  const loadAgentDocuments = async (agent) => {
    const result = await b2bStore.fetchAgentDocuments(agent.id)
    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, tr('مستندات الوكالة', 'Agency Documents'))
      return
    }
    agentDocuments.value = { ...agentDocuments.value, [agent.id]: result.documents }
  }

  const downloadDocument = async (doc) => {
    const result = await b2bStore.downloadAgentDocument(doc)
    if (!result.success) notifyStore.notify(result.message, 'error', 5000, tr('مستندات الوكالة', 'Agency Documents'))
  }

  const pendingTopups = computed(() => b2bStore.topupRequests.filter(r => r.status === 'pending'))

  const reviewTopupHandler = async (request, approve) => {
    if (topupReviewingId.value !== null) return
    topupReviewingId.value = request.id
    try {
      const result = await b2bStore.reviewTopup(request.id, approve)
      if (!result.success) {
        notifyStore.notify(result.message, 'error', 5000, tr('طلبات الشحن', 'Top-up Requests'))
        return
      }
      notifyStore.notify(
        approve ? tr(`تم اعتماد شحن ${request.amount_kwd} د.ك لـ ${request.company_name} وإضافته لكشف الحساب`, `Top-up of ${request.amount_kwd} KWD for ${request.company_name} approved and added to the account statement`) : tr(`تم رفض طلب الشحن (${request.transfer_reference})`, `Top-up request (${request.transfer_reference}) rejected`),
        approve ? 'success' : 'info', 4000, tr('طلبات الشحن', 'Top-up Requests')
      )
    } finally {
      topupReviewingId.value = null
    }
  }

  const changeAgentStatus = async (agentId, status) => {
    const result = await b2bStore.updateAgentStatus(agentId, status)
    notifyStore.notify(result.success ? tr(`تم تحديث حالة الحساب إلى (${agentStatusLabel(status)})`, `Account status updated to (${agentStatusLabel(status)})`) : result.message, result.success ? 'success' : 'error', 3500, tr('حالة الحساب', 'Account Status'))
  }

  const deleteAgentHandler = (agent) => {
    triggerDeleteConfirm(
      tr(`حذف حساب (${agent.companyName})`, `Delete account (${agent.companyName})`),
      tr(`هل أنت متأكد من رغبتك في حذف هذا الحساب نهائياً من النظام؟ لا يمكن التراجع عن هذه الخطوة.`, `Are you sure you want to permanently delete this account from the system? This cannot be undone.`),
      async () => {
        const result = await b2bStore.deleteAgent(agent.id)
        notifyStore.notify(result.success ? tr(`تم حذف حساب (${agent.companyName}) من المنظومة بنجاح`, `Account (${agent.companyName}) deleted from the system`) : result.message, result.success ? 'info' : 'error', 4000)
      }
    )
  }

  watch(activeTab, (tab) => {
    if (tab === 'b2b' && authStore.can('b2b.manage')) {
      b2bStore.fetchTopupRequests({ admin: true, status: 'pending' })
      b2bStore.fetchTiers()
    }
  }, { immediate: true })

  return { b2bSearchQuery, b2bStatusFilter, activeTiers, showCommissionModal, selectedAgentForCommission, tempCommissionRate, commissionApproveMode, tempCommissionTier, commissionSubmitting, showWalletModal, selectedAgentForWallet, walletActionType, walletAmountInput, walletReasonInput, walletSubmitting, topupReviewingId, pendingAgents, approveAgentHandler, filteredAgents, openCommissionModal, saveCommissionRate, deleteTierHandler, openWalletModal, saveWalletBalance, agentDocuments, loadAgentDocuments, downloadDocument, pendingTopups, reviewTopupHandler, changeAgentStatus, deleteAgentHandler }
}
