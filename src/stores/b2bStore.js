import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { b2bApi, bookingsApi } from '../services/api.js'

export const useB2BStore = defineStore('b2b', () => {
  // Server data only, kept in memory: nothing about another account survives in this browser's storage.
  const registeredAgents = ref([])
  const b2bBookings = ref([])
  const currentAgent = ref(null)

  // Signing out (or a 401) wipes whatever the previous account loaded.
  if (typeof window !== 'undefined') {
    window.addEventListener('raseel_session_cleared', () => {
      registeredAgents.value = []
      b2bBookings.value = []
      currentAgent.value = null
    })
  }
  const loading = ref(false)

  const pendingAgentsCount = computed(() => {
    return registeredAgents.value.filter(a => a.status === 'قيد المراجعة').length
  })

  // Normalize API Agent resource to frontend state
  const normalizeAgent = (raw) => {
    if (!raw) return null
    return {
      id: raw.agentCode || raw.agent_code || raw.id,
      numericId: raw.id,
      agentCode: raw.agentCode || raw.agent_code || `AGT-${raw.id}`,
      companyName: raw.companyName || raw.company_name || '',
      contactPerson: raw.contactPerson || raw.contact_person || '',
      licenseNumber: raw.licenseNumber || raw.license_number || '',
      crNumber: raw.crNumber || raw.cr_number || '',
      country: raw.country || 'الكويت',
      city: raw.city || 'مدينة الكويت',
      phone: raw.phone || '',
      email: raw.email || '',
      status: raw.status || 'معتمد',
      tier: raw.tier || 'Gold Partner',
      commissionRate: Number(raw.commissionRate !== undefined ? raw.commissionRate : raw.commission_rate) || 15,
      walletBalanceKWD: Number(raw.walletBalanceKWD !== undefined ? raw.walletBalanceKWD : raw.wallet_balance_kwd) || 0,
      totalBookings: Number(raw.totalBookings !== undefined ? raw.totalBookings : raw.total_bookings) || 0,
      totalRevenueKWD: Number(raw.totalRevenueKWD !== undefined ? raw.totalRevenueKWD : raw.total_revenue_kwd) || 0,
      createdAt: raw.createdAt || raw.created_at?.substring(0, 10) || new Date().toISOString().substring(0, 10)
    }
  }

  // Live API: Fetch logged-in customer's B2B profile from GET /api/v1/customer/b2b-profile
  const fetchB2bProfile = async () => {
    loading.value = true
    try {
      const res = await b2bApi.getProfile()
      const payload = res.data?.data || res.data
      const rawAgent = payload.agent || payload
      if (rawAgent) {
        const normalized = normalizeAgent(rawAgent)
        if (payload.wallet_balance_kwd !== undefined) {
          normalized.walletBalanceKWD = Number(payload.wallet_balance_kwd)
        }
        if (payload.commission_rate !== undefined) {
          normalized.commissionRate = Number(payload.commission_rate)
        }
        currentAgent.value = normalized

        // Sync into registeredAgents
        const idx = registeredAgents.value.findIndex(a => a.id === normalized.id || a.agentCode === normalized.agentCode)
        if (idx !== -1) {
          registeredAgents.value[idx] = { ...registeredAgents.value[idx], ...normalized }
        } else {
          registeredAgents.value.push(normalized)
        }
        return currentAgent.value
      }
    } catch (err) {
      console.warn('Could not fetch B2B profile from API, using cached agent profile:', err.message)
    } finally {
      loading.value = false
    }
    return currentAgent.value
  }

  // Live API: Fetch all B2B agents from GET /api/v1/admin/b2b-agents
  const fetchAgents = async () => {
    loading.value = true
    try {
      const res = await b2bApi.getAll()
      const list = res.data?.data || res.data
      if (Array.isArray(list)) {
        registeredAgents.value = list.map(normalizeAgent)
      }
      return registeredAgents.value
    } catch (err) {
      console.warn('Could not fetch B2B agents list from API:', err.message)
      return registeredAgents.value
    } finally {
      loading.value = false
    }
  }

  // Live API: Fetch customer B2B bookings from GET /api/v1/customer/bookings
  const fetchCustomerBookings = async () => {
    try {
      const res = await bookingsApi.customerBookings()
      const list = res.data?.data || res.data
      if (Array.isArray(list)) {
        b2bBookings.value = list.map(b => ({
          id: b.booking_code || b.bookingCode || `B2B-${b.id}`,
          numericId: b.id,
          agentId: currentAgent.value?.id || b.b2b_agent_id || b.b2bAgentId,
          agentCompany: currentAgent.value?.companyName || 'وكيل معتمد',
          packageName: b.package_name || b.packageName || b.package?.title?.ar || 'برنامج سياحي فاخر',
          leadPassenger: b.customer_name || b.customerName || '',
          passengersCount: Number(b.guests_count || b.guestsCount) || 1,
          travelDate: b.travel_date || b.travelDate || '',
          regularTotalKWD: Number(b.total_price_kwd || b.totalPriceKWD) || 0,
          agentNetTotalKWD: Number(b.net_price_kwd || b.netPriceKWD) || 0,
          agentProfitKWD: Number(b.agent_profit_kwd || b.agentProfitKWD) || (Number(b.total_price_kwd || 0) - Number(b.net_price_kwd || 0)),
          status: b.status || 'مؤكد',
          paymentStatus: b.payment_status || b.paymentStatus || 'مدفوع من المحفظة',
          createdAt: b.created_at?.substring(0, 16) || new Date().toISOString().substring(0, 16)
        }))
      }
      return b2bBookings.value
    } catch (err) {
      console.warn('Could not fetch customer bookings from API:', err.message)
      return b2bBookings.value
    }
  }

  // Switch / Bind active agent
  const setCurrentAgent = (agentId) => {
    const agent = registeredAgents.value.find(a => a.id === agentId || a.agentCode === agentId)
    if (agent) {
      currentAgent.value = { ...agent }
      return currentAgent.value
    }
    return null
  }

  // Without an id: the signed-in agency's own list (already scoped by the server). With an id: admin-side filter.
  const getAgentBookings = (agentId) => {
    if (!agentId) return b2bBookings.value
    return b2bBookings.value.filter(b => String(b.agentId) === String(agentId))
  }

  // Live API: Register Agent via POST /api/v1/b2b/register
  // Public agency self-registration. Returns { success, agent } or { success: false, message, errors };
  // there is no local fallback: an application that never reached the server must not look submitted.
  const registerAgent = async (agentData) => {
    try {
      const res = await b2bApi.register({
        company_name: agentData.companyName,
        contact_person: agentData.contactPerson,
        email: agentData.email,
        phone: agentData.phone,
        country: agentData.country || 'الكويت',
        city: agentData.city || 'مدينة الكويت',
        license_number: agentData.licenseNumber,
        cr_number: agentData.crNumber,
        password: agentData.password,
        password_confirmation: agentData.passwordConfirmation
      })
      return { success: true, agent: normalizeAgent(res.data?.data || res.data?.agent) }
    } catch (err) {
      const data = err.response?.data
      return { success: false, message: data?.message || 'تعذر إرسال الطلب، تحقق من الاتصال وحاول مرة أخرى.', errors: data?.errors || {} }
    }
  }

  // Live API: Create Agent via POST /api/v1/admin/b2b-agents
  const addAgent = async (agentData) => {
    try {
      const res = await b2bApi.create({
        company_name: agentData.companyName,
        contact_person: agentData.contactPerson,
        email: agentData.email,
        phone: agentData.phone,
        country: agentData.country,
        city: agentData.city,
        license_number: agentData.licenseNumber,
        cr_number: agentData.crNumber,
        tier: agentData.tier || 'Gold Partner',
        commission_rate: Number(agentData.commissionRate) || 15,
        wallet_balance_kwd: Number(agentData.walletBalanceKWD) || 0,
        status: agentData.status || 'معتمد'
      })
      const created = normalizeAgent(res.data?.data || res.data)
      if (created) {
        registeredAgents.value.unshift(created)
        return created
      }
    } catch (err) {
      console.warn('API admin agent creation failed, using local fallback:', err.message)
    }

    const newAgent = {
      id: `AGT-${Math.floor(900 + Math.random() * 99)}`,
      status: agentData.status || 'معتمد',
      tier: agentData.tier || 'Standard',
      commissionRate: Number(agentData.commissionRate) || 10,
      walletBalanceKWD: Number(agentData.walletBalanceKWD) || 0,
      totalBookings: 0,
      totalRevenueKWD: 0,
      createdAt: new Date().toISOString().substring(0, 10),
      ...agentData
    }
    registeredAgents.value.unshift(newAgent)
    return newAgent
  }

  // Live API: Update Agent via PUT /api/v1/admin/b2b-agents/{id}
  const updateAgent = async (agentId, updatedData) => {
    const idx = registeredAgents.value.findIndex(a => a.id === agentId || a.agentCode === agentId)
    if (idx !== -1) {
      Object.assign(registeredAgents.value[idx], updatedData)
      if (currentAgent.value && (currentAgent.value.id === agentId || currentAgent.value.agentCode === agentId)) {
        Object.assign(currentAgent.value, updatedData)
      }
    }

    try {
      await b2bApi.update(agentId, {
        company_name: updatedData.companyName,
        contact_person: updatedData.contactPerson,
        phone: updatedData.phone,
        email: updatedData.email,
        country: updatedData.country,
        city: updatedData.city,
        license_number: updatedData.licenseNumber,
        cr_number: updatedData.crNumber,
        tier: updatedData.tier,
        commission_rate: updatedData.commissionRate,
        wallet_balance_kwd: updatedData.walletBalanceKWD,
        status: updatedData.status
      })
    } catch (err) {
      console.warn('API agent update failed:', err.message)
    }

    return idx !== -1 ? registeredAgents.value[idx] : null
  }

  // Live API: Adjust Commission via PUT /api/v1/admin/b2b-agents/{id}/commission
  const updateCommission = async (agentId, newRate) => {
    const rate = Math.max(1, Math.min(60, Number(newRate) || 10))
    try {
      await b2bApi.updateCommission(agentId, rate)
    } catch (err) {
      console.warn('API commission update failed:', err.message)
    }

    const updated = updateAgent(agentId, { commissionRate: rate })
    return updated
  }

  // Alias adjustCommissionRate -> updateCommission
  const adjustCommissionRate = updateCommission

  // Live API: Top up or adjust wallet balance via POST /api/v1/admin/b2b-agents/{id}/wallet
  const topUpWallet = async (agentId, amount, note = '') => {
    const added = Number(amount) || 0
    try {
      const res = await b2bApi.topUpWallet(agentId, {
        amount_kwd: added,
        amount: added,
        type: 'credit',
        description: note || 'Top-up wallet balance'
      })
      const newBal = res.data?.wallet_balance_kwd
      if (newBal !== undefined) {
        return updateAgent(agentId, { walletBalanceKWD: Number(newBal) })
      }
    } catch (err) {
      console.warn('API wallet top-up failed, falling back to local calculation:', err.message)
    }

    const agent = registeredAgents.value.find(a => a.id === agentId || a.agentCode === agentId)
    if (agent) {
      const currentBal = Number(agent.walletBalanceKWD) || 0
      const newBal = Math.max(0, currentBal + added)
      return updateAgent(agentId, { walletBalanceKWD: newBal })
    }
    return null
  }

  // Alias topupWallet -> topUpWallet
  const topupWallet = topUpWallet

  const setWalletBalance = async (agentId, exactBalance) => {
    const bal = Math.max(0, Number(exactBalance) || 0)
    return updateAgent(agentId, { walletBalanceKWD: bal })
  }

  const updateAgentStatus = async (agentId, newStatus, newRate = null) => {
    const fields = { status: newStatus }
    if (newRate !== null) fields.commissionRate = Number(newRate)
    return updateAgent(agentId, fields)
  }

  const updateAgentTier = async (agentId, newTier, newRate) => {
    return updateAgent(agentId, {
      tier: newTier,
      commissionRate: Number(newRate),
      status: 'معتمد'
    })
  }

  const deleteAgent = async (agentId) => {
    try {
      await b2bApi.delete(agentId)
    } catch (err) {
      console.warn('API agent deletion failed:', err.message)
    }

    const idx = registeredAgents.value.findIndex(a => a.id === agentId || a.agentCode === agentId)
    if (idx !== -1) {
      registeredAgents.value.splice(idx, 1)
      if (currentAgent.value && (currentAgent.value.id === agentId || currentAgent.value.agentCode === agentId)) {
        currentAgent.value = registeredAgents.value[0] || null
      }
      return true
    }
    return false
  }

  // Live API: Create B2B Booking via POST /api/v1/bookings
  const createB2BBooking = async (bookingData) => {
    const agent = currentAgent.value
    const agentId = agent?.id

    // Agency, price, status and payment status are decided by the server, never sent from here.
    const payload = {
      package_id: bookingData.packageId || undefined,
      package_name: bookingData.packageName || undefined,
      customer_name: bookingData.leadPassenger || 'عميل وكيل B2B',
      customer_phone: bookingData.phone || agent?.phone || '+965 22441188',
      guests_count: Number(bookingData.passengersCount) || 2,
      travel_date: bookingData.travelDate || new Date().toISOString().substring(0, 10),
      payment_method: bookingData.paymentStatus === 'مدفوع من المحفظة' ? 'wallet' : 'bank_transfer',
      notes: `حجز وكالة سياحية B2B: ${agent?.companyName || ''}`
    }

    try {
      const res = await bookingsApi.createAsCustomer(payload)
      const created = res.data?.data || res.data
      if (created) {
        const mapped = {
          id: created.booking_code || created.bookingCode || `B2B-${created.id}`,
          agentId: agentId,
          agentCompany: agent?.companyName || 'وكيل معتمد',
          packageName: created.package_name || bookingData.packageName || 'برنامج سياحي فاخر',
          leadPassenger: created.customer_name || bookingData.leadPassenger,
          passengersCount: Number(created.guests_count) || Number(bookingData.passengersCount) || 2,
          travelDate: created.travel_date || bookingData.travelDate,
          regularTotalKWD: Number(created.total_price_kwd) || 0,
          agentNetTotalKWD: Number(created.net_price_kwd) || 0,
          agentProfitKWD: Number(created.agent_profit_kwd) || 0,
          status: created.status,
          paymentStatus: created.payment_status,
          createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
        }
        b2bBookings.value.unshift(mapped)

        // Mirror the debit the server actually made (it is the source of truth for the balance)
        if (created.payment_status === 'مدفوع من المحفظة') {
          const currentBal = Number(agent?.walletBalanceKWD) || 0
          updateAgent(agentId, { walletBalanceKWD: Math.round((currentBal - mapped.agentNetTotalKWD) * 1000) / 1000 })
        }
        return mapped
      }
    } catch (err) {
      console.warn('API booking creation failed, using optimistic state:', err.message)
    }

    const newBooking = {
      id: `B2B-${Math.floor(8800 + Math.random() * 900)}`,
      agentId: agentId,
      agentCompany: agent?.companyName || 'وكيل معتمد',
      status: 'قيد المراجعة',
      paymentStatus: 'في انتظار التحويل',
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      ...bookingData
    }
    b2bBookings.value.unshift(newBooking)

    if (agent) {
      const isWalletPayment = newBooking.paymentStatus === 'مدفوع من المحفظة' || newBooking.paymentStatus === 'مدفوع'
      const netKWD = Number(newBooking.agentNetTotalKWD) || 0
      const currentBal = Number(agent.walletBalanceKWD) || 0
      const updatedFields = {
        totalBookings: (agent.totalBookings || 0) + 1,
        totalRevenueKWD: (agent.totalRevenueKWD || 0) + (newBooking.regularTotalKWD || 0)
      }
      if (isWalletPayment && netKWD > 0) {
        updatedFields.walletBalanceKWD = Math.max(0, currentBal - netKWD)
      }
      updateAgent(agent.id, updatedFields)
    }

    return newBooking
  }

  const updateBookingStatus = (bookingId, newStatus, paymentStatus = null) => {
    const booking = b2bBookings.value.find(b => b.id === bookingId)
    if (booking) {
      booking.status = newStatus
      if (paymentStatus) booking.paymentStatus = paymentStatus
      return booking
    }
    return null
  }

  return {
    currentAgent,
    registeredAgents,
    b2bBookings,
    pendingAgentsCount,
    loading,
    fetchB2bProfile,
    fetchAgents,
    fetchCustomerBookings,
    setCurrentAgent,
    getAgentBookings,
    registerAgent,
    addAgent,
    updateAgent,
    updateCommission,
    adjustCommissionRate,
    topUpWallet,
    topupWallet,
    setWalletBalance,
    updateAgentStatus,
    updateAgentTier,
    deleteAgent,
    createB2BBooking,
    updateBookingStatus
  }
})
