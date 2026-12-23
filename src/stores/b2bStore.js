import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { b2bApi, bookingsApi } from '../services/api.js'
import { toAgentStatus, toBookingStatus } from '../utils/statuses.js'
import { tr } from '../i18n'

export const useB2BStore = defineStore('b2b', () => {
  // Server data only, kept in memory: nothing about another account survives in this browser's storage.
  const registeredAgents = ref([])
  const b2bBookings = ref([])
  const currentAgent = ref(null)
  const tiers = ref([])

  // Signing out (or a 401) wipes whatever the previous account loaded.
  if (typeof window !== 'undefined') {
    window.addEventListener('raseel_session_cleared', () => {
      registeredAgents.value = []
      b2bBookings.value = []
      currentAgent.value = null
      tiers.value = []
      topupRequests.value = []
      walletTransactions.value = []
    })
  }
  const loading = ref(false)

  const pendingAgentsCount = computed(() => {
    return registeredAgents.value.filter(a => a.status === 'pending').length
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
      status: toAgentStatus(raw.status) || 'pending',
      tier: raw.tier || 'Gold Partner',
      commissionRate: Number(raw.commissionRate ?? raw.commission_rate ?? 15),
      walletBalanceKWD: Number(raw.walletBalanceKWD ?? raw.wallet_balance_kwd ?? 0),
      totalBookings: Number(raw.totalBookings ?? raw.total_bookings ?? 0),
      totalRevenueKWD: Number(raw.totalRevenueKWD ?? raw.total_revenue_kwd ?? 0),
      createdAt: raw.createdAt || raw.created_at?.substring(0, 10) || new Date().toISOString().substring(0, 10)
    }
  }

  // Live API: Fetch logged-in customer's B2B profile from GET /api/v1/customer/b2b-profile
  const fetchB2bProfile = async () => {
    loading.value = true
    try {
      const res = await b2bApi.getProfile()
      const payload = res.data?.data || res.data
      const rawAgent = payload && Object.prototype.hasOwnProperty.call(payload, 'agent') ? payload.agent : payload
      if (!rawAgent) {
        currentAgent.value = null
        return null
      }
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
          agentId: b.agentId || b.b2b_agent?.agent_code || currentAgent.value?.id || b.b2b_agent_id || b.b2bAgentId,
          agentCompany: b.b2b_agent?.company_name || b.b2bAgent?.company_name || currentAgent.value?.companyName || tr('وكيل معتمد', 'Authorized Agent'),
          packageName: b.package_name || b.packageName || (b.package?.title ? tr(b.package.title.ar, b.package.title.en) : tr('برنامج سياحي فاخر', 'Tour Package')),
          leadPassenger: b.customer_name || b.customerName || '',
          passengersCount: Number(b.guests_count || b.guestsCount) || 1,
          travelDate: b.travel_date || b.travelDate || '',
          regularTotalKWD: Number(b.total_price_kwd || b.totalPriceKWD) || 0,
          agentNetTotalKWD: Number(b.net_price_kwd || b.netPriceKWD) || 0,
          agentProfitKWD: Number(b.agent_profit_kwd || b.agentProfitKWD) || (Number(b.total_price_kwd || 0) - Number(b.net_price_kwd || 0)),
          status: toBookingStatus(b.status) || 'pending',
          paymentStatus: b.payment_status || b.paymentStatus || '',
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
      const fields = {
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
      }
      const files = Array.from(agentData.documents || [])
      let body = fields
      if (files.length) {
        body = new FormData()
        Object.entries(fields).forEach(([k, v]) => { if (v !== undefined && v !== null) body.append(k, v) })
        files.forEach(file => body.append('documents[]', file))
      }
      const res = await b2bApi.register(body)
      return { success: true, agent: normalizeAgent(res.data?.data || res.data?.agent) }
    } catch (err) {
      const data = err.response?.data
      return { success: false, message: data?.message || tr('تعذر إرسال الطلب، تحقق من الاتصال وحاول مرة أخرى.', 'Could not send the request. Check your connection and try again.'), errors: data?.errors || {} }
    }
  }

  const apiFailure = (err, fallback) => ({
    success: false,
    message: err?.response?.data?.message || fallback,
    errors: err?.response?.data?.errors || {}
  })

  const findAgent = (agentId) =>
    registeredAgents.value.find(a => a.id === agentId || a.agentCode === agentId || String(a.numericId) === String(agentId))

  // The API addresses agencies by numeric id (agent codes such as AGT-901 break the unique-email rule on update).
  const apiIdFor = (agentId) => findAgent(agentId)?.numericId ?? currentAgent.value?.numericId ?? agentId

  // Replace the local copy with what the server returned, never with what we sent.
  const applyServerAgent = (raw) => {
    const fresh = normalizeAgent(raw)
    if (!fresh) return null
    const idx = registeredAgents.value.findIndex(a => a.numericId === fresh.numericId || a.agentCode === fresh.agentCode)
    if (idx !== -1) registeredAgents.value[idx] = fresh
    if (currentAgent.value && (currentAgent.value.numericId === fresh.numericId || currentAgent.value.agentCode === fresh.agentCode)) {
      currentAgent.value = { ...fresh }
    }
    return fresh
  }

  const toAgentPayload = (fields) => {
    const map = {
      companyName: 'company_name',
      contactPerson: 'contact_person',
      email: 'email',
      phone: 'phone',
      country: 'country',
      city: 'city',
      licenseNumber: 'license_number',
      crNumber: 'cr_number',
      tier: 'tier',
      commissionRate: 'commission_rate',
      status: 'status'
    }
    const payload = {}
    for (const [key, apiKey] of Object.entries(map)) {
      if (fields[key] !== undefined) payload[apiKey] = fields[key]
    }
    return payload
  }

  // POST /admin/b2b-agents. An opening balance is sent once and recorded by the server as a ledger credit.
  const addAgent = async (agentData) => {
    try {
      const payload = toAgentPayload({ tier: 'Standard', status: 'approved', ...agentData })
      if (Number(agentData.walletBalanceKWD) > 0) payload.wallet_balance_kwd = Number(agentData.walletBalanceKWD)
      if (agentData.loginPassword && String(agentData.loginPassword).trim()) {
        payload.login_password = String(agentData.loginPassword).trim()
      }
      const res = await b2bApi.create(payload)
      const created = normalizeAgent(res.data?.data || res.data)
      registeredAgents.value.unshift(created)
      return { success: true, agent: created }
    } catch (err) {
      return apiFailure(err, tr('تعذر إنشاء حساب الوكيل.', 'Could not create the agent account.'))
    }
  }

  // PUT /admin/b2b-agents/{id}. The wallet balance is not an editable field (see adjustWallet).
  const updateAgent = async (agentId, fields) => {
    try {
      const res = await b2bApi.update(apiIdFor(agentId), toAgentPayload(fields))
      return { success: true, agent: applyServerAgent(res.data?.data || res.data) }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحديث بيانات الوكيل.', 'Could not update the agent details.'))
    }
  }

  const updateCommission = async (agentId, newRate, options = {}) => {
    try {
      const res = await b2bApi.updateCommission(apiIdFor(agentId), Number(newRate), options)
      return { success: true, agent: applyServerAgent(res.data?.data || res.data) }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحديث نسبة العمولة.', 'Could not update the commission rate.'))
    }
  }

  const adjustCommissionRate = updateCommission

  // ---------------------------------------------------------------- B2B Commission Tiers CRUD
  const normalizeTier = (raw) => {
    if (!raw) return null
    return {
      id: raw.id,
      name: raw.name || '',
      labelAr: raw.labelAr || raw.label_ar || raw.name || '',
      labelEn: raw.labelEn || raw.label_en || raw.name || '',
      commissionRate: Number(raw.commissionRate ?? raw.commission_rate ?? 10),
      badgeColor: raw.badgeColor || raw.badge_color || 'amber',
      descriptionAr: raw.descriptionAr ?? raw.description_ar ?? '',
      descriptionEn: raw.descriptionEn ?? raw.description_en ?? '',
      sortOrder: Number(raw.sortOrder ?? raw.sort_order ?? 0),
      active: raw.active !== undefined ? Boolean(raw.active) : true,
      agentsCount: Number(raw.agents_count ?? 0)
    }
  }

  const toTierPayload = (fields) => ({
    name: fields.name || fields.labelEn || fields.labelAr,
    label_ar: fields.labelAr,
    label_en: fields.labelEn,
    commission_rate: Number(fields.commissionRate ?? 10),
    badge_color: fields.badgeColor || 'amber',
    description_ar: fields.descriptionAr || null,
    description_en: fields.descriptionEn || null,
    sort_order: Number(fields.sortOrder ?? 0),
    active: fields.active !== undefined ? Boolean(fields.active) : true
  })

  const fetchTiers = async () => {
    try {
      const res = await b2bApi.getTiers()
      const list = res.data?.data || res.data
      if (Array.isArray(list)) {
        tiers.value = list.map(normalizeTier)
      }
      return { success: true, tiers: tiers.value }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحميل برامج الاعتمادات والنسب.', 'Could not load commission tiers.'))
    }
  }

  const createTier = async (fields) => {
    try {
      const res = await b2bApi.createTier(toTierPayload(fields))
      const created = normalizeTier(res.data?.data || res.data)
      tiers.value.push(created)
      tiers.value.sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
      return { success: true, tier: created }
    } catch (err) {
      return apiFailure(err, tr('تعذر إنشاء برنامج الاعتماد.', 'Could not create the commission tier.'))
    }
  }

  const updateTier = async (id, fields) => {
    try {
      const res = await b2bApi.updateTier(id, toTierPayload(fields))
      const updated = normalizeTier(res.data?.data || res.data)
      const idx = tiers.value.findIndex(t => t.id === id)
      if (idx !== -1) tiers.value[idx] = updated
      tiers.value.sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
      // Refresh agents in case tier name changed
      if (registeredAgents.value.length > 0) await fetchAgents()
      return { success: true, tier: updated }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحديث برنامج الاعتماد.', 'Could not update the commission tier.'))
    }
  }

  const deleteTier = async (id) => {
    try {
      await b2bApi.deleteTier(id)
      tiers.value = tiers.value.filter(t => t.id !== id)
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر حذف برنامج الاعتماد.', 'Could not delete the commission tier.'))
    }
  }

  // POST /admin/b2b-agents/{id}/wallet. Sends the movement (type + amount + reason); the server
  // applies it under a row lock and returns the resulting balance, so concurrent admins can't overwrite each other.
  const adjustWallet = async (agentId, { type = 'credit', amount, description = '' }) => {
    try {
      const res = await b2bApi.topUpWallet(apiIdFor(agentId), {
        type,
        amount: Number(amount),
        description: description || (type === 'credit' ? 'شحن رصيد المحفظة' : 'خصم من رصيد المحفظة')
      })
      return { success: true, agent: applyServerAgent(res.data?.data), balance: Number(res.data?.wallet_balance_kwd) }
    } catch (err) {
      return apiFailure(err, tr('تعذر تنفيذ حركة المحفظة.', 'Could not process the wallet transaction.'))
    }
  }

  const topUpWallet = (agentId, amount, note = '') => adjustWallet(agentId, { type: 'credit', amount, description: note })
  const topupWallet = topUpWallet

  // ---------------------------------------------------------------- Agency documents (staff)
  const fetchAgentDocuments = async (agentId) => {
    try {
      const res = await b2bApi.getDocuments(apiIdFor(agentId))
      return { success: true, documents: res.data?.data || [] }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحميل مستندات الوكالة.', 'Could not load the agency documents.'))
    }
  }

  const downloadAgentDocument = async (doc) => {
    try {
      const res = await b2bApi.downloadDocument(doc.id)
      const url = URL.createObjectURL(res.data)
      const a = document.createElement('a')
      a.href = url
      a.download = doc.original_name
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر تنزيل المستند.', 'Could not download the document.'))
    }
  }

  // ---------------------------------------------------------------- Wallet top-up requests & ledger
  const topupRequests = ref([])
  const walletTransactions = ref([])

  const fetchCustomerWallet = async () => {
    try {
      const res = await b2bApi.getWallet()
      const payload = res.data?.data || res.data || {}
      const list = payload.transactions || res.data?.transactions || []
      walletTransactions.value = Array.isArray(list) ? list : []
      if (currentAgent.value && payload.wallet_balance_kwd !== undefined) {
        currentAgent.value.walletBalanceKWD = Number(payload.wallet_balance_kwd)
      }
      return { success: true, transactions: walletTransactions.value }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحميل كشف المحفظة.', 'Could not load wallet transactions.'))
    }
  }

  const fetchTopupRequests = async ({ admin = false, status } = {}) => {
    try {
      const res = admin ? await b2bApi.getAllTopupRequests(status ? { status } : {}) : await b2bApi.getTopupRequests()
      topupRequests.value = res.data?.data || []
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحميل طلبات الشحن.', 'Could not load wallet recharge requests.'))
    }
  }

  // Customer: the balance does not change here; staff credit it after verifying the transfer.
  const requestTopup = async ({ amount, transferReference, notes = '' }) => {
    try {
      const res = await b2bApi.requestTopup({ amount_kwd: Number(amount), transfer_reference: transferReference, notes })
      topupRequests.value.unshift(res.data?.data)
      return { success: true, request: res.data?.data }
    } catch (err) {
      return apiFailure(err, tr('تعذر إرسال طلب الشحن.', 'Could not send the wallet recharge request.'))
    }
  }

  const reviewTopup = async (id, approve, reviewNote = '') => {
    try {
      const res = approve ? await b2bApi.approveTopup(id, { review_note: reviewNote }) : await b2bApi.rejectTopup(id, { review_note: reviewNote })
      const updated = res.data?.data
      const idx = topupRequests.value.findIndex(r => r.id === id)
      if (idx !== -1) topupRequests.value[idx] = updated
      if (approve && updated?.agent_code) {
        const agent = findAgent(updated.agent_code)
        if (agent) agent.walletBalanceKWD = Number(res.data?.wallet_balance_kwd)
      }
      return { success: true, request: updated }
    } catch (err) {
      return apiFailure(err, tr('تعذر مراجعة طلب الشحن.', 'Could not review the wallet recharge request.'))
    }
  }

  const updateAgentStatus = async (agentId, newStatus, newRate = null) => {
    const fields = { status: newStatus }
    if (newRate !== null) fields.commissionRate = Number(newRate)
    return updateAgent(agentId, fields)
  }

  const updateAgentTier = async (agentId, newTier, newRate) =>
    updateAgent(agentId, { tier: newTier, commissionRate: Number(newRate), status: 'approved' })

  const deleteAgent = async (agentId) => {
    try {
      await b2bApi.delete(apiIdFor(agentId))
      registeredAgents.value = registeredAgents.value.filter(a => !(a.id === agentId || a.agentCode === agentId))
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر حذف حساب الوكيل.', 'Could not delete the agent account.'))
    }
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
      payment_method: bookingData.paymentMethod || (bookingData.paymentStatus === 'مدفوع من المحفظة' ? 'wallet' : 'bank_transfer'),
      notes: `حجز وكالة سياحية B2B: ${agent?.companyName || ''}`
    }

    try {
      const res = await bookingsApi.createAsCustomer(payload)
      const created = res.data?.data || res.data
      if (created) {
        const mapped = {
          id: created.booking_code || created.bookingCode || `B2B-${created.id}`,
          numericId: created.id,
          agentId: agentId,
          agentCompany: agent?.companyName || tr('وكيل معتمد', 'Authorized Agent'),
          packageName: created.package_name || bookingData.packageName || tr('برنامج سياحي فاخر', 'Tour Package'),
          leadPassenger: created.customer_name || bookingData.leadPassenger,
          passengersCount: Number(created.guests_count) || Number(bookingData.passengersCount) || 2,
          travelDate: created.travel_date || bookingData.travelDate,
          regularTotalKWD: Number(created.total_price_kwd) || 0,
          agentNetTotalKWD: Number(created.net_price_kwd) || 0,
          agentProfitKWD: Number(created.agent_profit_kwd) || 0,
          status: toBookingStatus(created.status),
          paymentStatus: created.payment_status || '',
          createdAt: created.created_at?.replace('T', ' ').substring(0, 16) || new Date().toISOString().replace('T', ' ').substring(0, 16)
        }
        b2bBookings.value.unshift(mapped)

        // The server is the source of truth for the balance after a wallet payment
        if (created.payment_status === 'مدفوع من المحفظة') {
          await fetchB2bProfile()
          await fetchCustomerWallet()
        }
        return { success: true, booking: mapped }
      }
    } catch (err) {
      return apiFailure(err, tr('تعذر تسجيل الحجز. لم يتم خصم أي مبلغ.', 'Could not register the booking. No amount was charged.'))
    }
    return { success: false, message: tr('استجابة غير متوقعة من الخادم.', 'Unexpected response from the server.') }
  }

  const toB2BBooking = (b) => ({
    id: b.booking_code || `B2B-${b.id}`,
    numericId: b.id,
    agentId: b.agentId || b.b2b_agent?.agent_code,
    agentCompany: b.b2b_agent?.company_name || b.b2bAgent?.company_name || '',
    packageName: b.package_name || (b.package?.title ? tr(b.package.title.ar, b.package.title.en) : ''),
    leadPassenger: b.customer_name || '',
    passengersCount: Number(b.guests_count) || 1,
    travelDate: b.travel_date || '',
    regularTotalKWD: Number(b.total_price_kwd) || 0,
    agentNetTotalKWD: Number(b.net_price_kwd) || 0,
    agentProfitKWD: Number(b.agent_profit_kwd) || 0,
    status: toBookingStatus(b.status),
    paymentStatus: b.payment_status || '',
    createdAt: b.created_at?.replace('T', ' ').substring(0, 16) || ''
  })

  // Staff view of every agency booking: GET /admin/bookings?is_b2b=1
  const fetchAdminB2BBookings = async () => {
    try {
      const res = await bookingsApi.getAll({ is_b2b: 1 })
      b2bBookings.value = (res.data?.data || []).map(toB2BBooking)
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحميل حجوزات الوكلاء.', 'Could not load agent bookings.'))
    }
  }

  // PATCH /admin/bookings/{id}/status; cancelling refunds a wallet payment on the server.
  const updateBookingStatus = async (bookingId, newStatus, paymentStatus = null) => {
    const booking = b2bBookings.value.find(b => b.id === bookingId || String(b.numericId) === String(bookingId))
    try {
      const res = await bookingsApi.updateStatus(booking?.numericId || bookingId, { status: newStatus, payment_status: paymentStatus || undefined })
      const updated = toB2BBooking(res.data?.data)
      const idx = b2bBookings.value.findIndex(b => b.numericId === updated.numericId)
      if (idx !== -1) b2bBookings.value[idx] = { ...b2bBookings.value[idx], ...updated }
      if (['cancelled', 'confirmed', 'completed', 'pending'].includes(newStatus) && registeredAgents.value.length > 0) {
        await fetchAgents()
      }
      return { success: true, booking: updated }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحديث حالة الحجز.', 'Could not update the booking status.'))
    }
  }

  // DELETE /admin/bookings/{id}; refunds wallet payment & reverses stats on server.
  const deleteB2BBooking = async (bookingId) => {
    const booking = b2bBookings.value.find(b => b.id === bookingId || String(b.numericId) === String(bookingId))
    try {
      await bookingsApi.delete(booking?.numericId || bookingId)
      b2bBookings.value = b2bBookings.value.filter(b => b.id !== bookingId && String(b.numericId) !== String(bookingId))
      if (registeredAgents.value.length > 0) await fetchAgents()
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر حذف الحجز.', 'Could not delete the booking.'))
    }
  }

  return {
    currentAgent,
    registeredAgents,
    tiers,
    b2bBookings,
    pendingAgentsCount,
    loading,
    fetchB2bProfile,
    fetchAgents,
    fetchTiers,
    createTier,
    updateTier,
    deleteTier,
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
    adjustWallet,
    fetchAgentDocuments,
    downloadAgentDocument,
    topupRequests,
    walletTransactions,
    fetchCustomerWallet,
    fetchTopupRequests,
    requestTopup,
    reviewTopup,
    updateAgentStatus,
    updateAgentTier,
    deleteAgent,
    createB2BBooking,
    fetchAdminB2BBookings,
    updateBookingStatus,
    deleteB2BBooking
  }
})
