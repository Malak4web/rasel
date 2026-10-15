import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { b2bApi, bookingsApi } from '../services/api.js'

const initialAgents = [
  {
    id: 'AGT-901',
    companyName: 'وكالة الأفق للسياحة والسفر',
    licenseNumber: 'TR-KW-44912',
    crNumber: 'CR-883019',
    country: 'الكويت',
    city: 'مدينة الكويت - العاصمة',
    contactPerson: 'خالد المنصور',
    phone: '+965 22441188',
    email: 'client@alofoktravel.com',
    status: 'معتمد',
    tier: 'Gold Partner',
    commissionRate: 15,
    walletBalanceKWD: 1450,
    totalBookings: 28,
    totalRevenueKWD: 4890,
    createdAt: '2025-01-20'
  },
  {
    id: 'AGT-902',
    companyName: 'شركة مسار العالم للسفريات',
    licenseNumber: 'TR-SA-11029',
    crNumber: 'CR-402918',
    country: 'السعودية',
    city: 'الرياض',
    contactPerson: 'عبدالعزيز الزهراني',
    phone: '+966 501122334',
    email: 'b2b@masarworld.sa',
    status: 'معتمد',
    tier: 'Silver Partner',
    commissionRate: 12,
    walletBalanceKWD: 820,
    totalBookings: 14,
    totalRevenueKWD: 2650,
    createdAt: '2025-03-11'
  },
  {
    id: 'AGT-903',
    companyName: 'مكتب الدانة للسياحة والرحلات',
    licenseNumber: 'TR-KW-99120',
    crNumber: 'CR-102948',
    country: 'الكويت',
    city: 'حولي',
    contactPerson: 'سالم الكندري',
    phone: '+965 99001122',
    email: 'aldana@tours.kw',
    status: 'قيد المراجعة',
    tier: 'Standard',
    commissionRate: 10,
    walletBalanceKWD: 0,
    totalBookings: 0,
    totalRevenueKWD: 0,
    createdAt: '2026-10-10'
  },
  {
    id: 'AGT-904',
    companyName: 'مجموعة الفهد لخدمات السفر الفاخر',
    licenseNumber: 'TR-AE-55201',
    crNumber: 'CR-772910',
    country: 'الإمارات',
    city: 'دبي',
    contactPerson: 'فهد الشامسي',
    phone: '+971 501234567',
    email: 'fahad@alfahadtravel.ae',
    status: 'معتمد',
    tier: 'Platinum VIP',
    commissionRate: 20,
    walletBalanceKWD: 3200,
    totalBookings: 42,
    totalRevenueKWD: 8900,
    createdAt: '2025-02-14'
  },
  {
    id: 'AGT-905',
    companyName: 'شركة النورس الدولية للرحلات',
    licenseNumber: 'TR-KW-33109',
    crNumber: 'CR-554109',
    country: 'الكويت',
    city: 'الفروانية',
    contactPerson: 'مبارك العجمي',
    phone: '+965 98765432',
    email: 'info@al-nawras.kw',
    status: 'موقوف',
    tier: 'Standard',
    commissionRate: 8,
    walletBalanceKWD: 120,
    totalBookings: 3,
    totalRevenueKWD: 450,
    createdAt: '2025-08-01'
  }
]

const initialB2BBookings = [
  {
    id: 'B2B-8801',
    agentId: 'AGT-901',
    agentCompany: 'وكالة الأفق للسياحة والسفر',
    packageName: 'رحلة شرم الشيخ الفاخرة - 5 أيام',
    leadPassenger: 'عمر فهد السعد',
    passengersCount: 4,
    travelDate: '2026-11-10',
    regularTotalKWD: 580,
    agentNetTotalKWD: 493,
    agentProfitKWD: 87,
    status: 'مؤكد',
    paymentStatus: 'مدفوع من المحفظة',
    createdAt: '2026-10-10 11:20'
  },
  {
    id: 'B2B-8802',
    agentId: 'AGT-901',
    agentCompany: 'وكالة الأفق للسياحة والسفر',
    packageName: 'سحر إسطنبول والبوسفور - 7 أيام',
    leadPassenger: 'جاسم محمد التميمي',
    passengersCount: 2,
    travelDate: '2026-11-20',
    regularTotalKWD: 440,
    agentNetTotalKWD: 374,
    agentProfitKWD: 66,
    status: 'قيد المراجعة',
    paymentStatus: 'في انتظار التحويل',
    createdAt: '2026-10-12 16:45'
  },
  {
    id: 'B2B-8803',
    agentId: 'AGT-901',
    agentCompany: 'وكالة الأفق للسياحة والسفر',
    packageName: 'عطلة البوسنة وسراييفو الطبيعية - 6 أيام',
    leadPassenger: 'عبدالرحمن العتيبي',
    passengersCount: 3,
    travelDate: '2026-12-05',
    regularTotalKWD: 750,
    agentNetTotalKWD: 637,
    agentProfitKWD: 113,
    status: 'مؤكد',
    paymentStatus: 'مدفوع من المحفظة',
    createdAt: '2026-10-13 10:15'
  },
  {
    id: 'B2B-8804',
    agentId: 'AGT-902',
    agentCompany: 'شركة مسار العالم للسفريات',
    packageName: 'جورجيا وتبليسي الساحرة - 5 أيام',
    leadPassenger: 'سلطان القحطاني',
    passengersCount: 2,
    travelDate: '2026-11-15',
    regularTotalKWD: 390,
    agentNetTotalKWD: 343,
    agentProfitKWD: 47,
    status: 'مؤكد',
    paymentStatus: 'مدفوع',
    createdAt: '2026-10-09 14:30'
  }
]

export const useB2BStore = defineStore('b2b', () => {
  const registeredAgents = ref(getStored('raseel_b2b_agents', initialAgents))
  const b2bBookings = ref(getStored('raseel_b2b_bookings', initialB2BBookings))
  const currentAgent = ref(getStored('raseel_current_agent', initialAgents[0]))
  const loading = ref(false)

  onSync('raseel_b2b_agents', (newList) => {
    if (Array.isArray(newList)) {
      registeredAgents.value = newList
      if (currentAgent.value) {
        const found = newList.find(a => a.id === currentAgent.value.id || a.agentCode === currentAgent.value.id)
        if (found) currentAgent.value = { ...found }
      }
    }
  })

  onSync('raseel_b2b_bookings', (newList) => {
    if (Array.isArray(newList)) b2bBookings.value = newList
  })

  onSync('raseel_current_agent', (updated) => {
    if (updated && (updated.id || updated.agentCode)) currentAgent.value = updated
  })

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
        setStored('raseel_current_agent', currentAgent.value)

        // Sync into registeredAgents
        const idx = registeredAgents.value.findIndex(a => a.id === normalized.id || a.agentCode === normalized.agentCode)
        if (idx !== -1) {
          registeredAgents.value[idx] = { ...registeredAgents.value[idx], ...normalized }
        } else {
          registeredAgents.value.push(normalized)
        }
        setStored('raseel_b2b_agents', registeredAgents.value)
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
      if (Array.isArray(list) && list.length > 0) {
        registeredAgents.value = list.map(normalizeAgent)
        setStored('raseel_b2b_agents', registeredAgents.value)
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
      if (Array.isArray(list) && list.length > 0) {
        b2bBookings.value = list.map(b => ({
          id: b.booking_code || b.bookingCode || `B2B-${b.id}`,
          numericId: b.id,
          agentId: b.b2b_agent_id || b.b2bAgentId || currentAgent.value?.id || 'AGT-901',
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
        setStored('raseel_b2b_bookings', b2bBookings.value)
      }
      return b2bBookings.value
    } catch (err) {
      console.warn('Could not fetch customer bookings from API, using cached data:', err.message)
      return b2bBookings.value
    }
  }

  // Switch / Bind active agent
  const setCurrentAgent = (agentId) => {
    const agent = registeredAgents.value.find(a => a.id === agentId || a.agentCode === agentId)
    if (agent) {
      currentAgent.value = { ...agent }
      setStored('raseel_current_agent', currentAgent.value)
      return currentAgent.value
    }
    return null
  }

  const getAgentBookings = (agentId) => {
    const id = agentId || currentAgent.value?.id || currentAgent.value?.agentCode
    return b2bBookings.value.filter(b => b.agentId === id || String(b.agentId) === String(id))
  }

  // Live API: Register Agent via POST /api/v1/b2b/register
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
        cr_number: agentData.crNumber
      })
      const created = normalizeAgent(res.data?.agent || res.data?.data)
      if (created) {
        registeredAgents.value.unshift(created)
        setStored('raseel_b2b_agents', registeredAgents.value)
        return created
      }
    } catch (err) {
      console.warn('API registration failed, using local fallback:', err.message)
    }

    const newAgent = {
      id: `AGT-${Math.floor(900 + Math.random() * 99)}`,
      status: 'قيد المراجعة',
      tier: 'Standard',
      commissionRate: 10,
      walletBalanceKWD: 0,
      totalBookings: 0,
      totalRevenueKWD: 0,
      createdAt: new Date().toISOString().substring(0, 10),
      ...agentData
    }
    registeredAgents.value.unshift(newAgent)
    setStored('raseel_b2b_agents', registeredAgents.value)
    return newAgent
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
        setStored('raseel_b2b_agents', registeredAgents.value)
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
    setStored('raseel_b2b_agents', registeredAgents.value)
    return newAgent
  }

  // Live API: Update Agent via PUT /api/v1/admin/b2b-agents/{id}
  const updateAgent = async (agentId, updatedData) => {
    const idx = registeredAgents.value.findIndex(a => a.id === agentId || a.agentCode === agentId)
    if (idx !== -1) {
      Object.assign(registeredAgents.value[idx], updatedData)
      if (currentAgent.value && (currentAgent.value.id === agentId || currentAgent.value.agentCode === agentId)) {
        Object.assign(currentAgent.value, updatedData)
        setStored('raseel_current_agent', currentAgent.value)
      }
      setStored('raseel_b2b_agents', registeredAgents.value)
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
      setStored('raseel_b2b_agents', registeredAgents.value)
      if (currentAgent.value && (currentAgent.value.id === agentId || currentAgent.value.agentCode === agentId)) {
        currentAgent.value = registeredAgents.value[0] || null
        setStored('raseel_current_agent', currentAgent.value)
      }
      return true
    }
    return false
  }

  // Live API: Create B2B Booking via POST /api/v1/bookings
  const createB2BBooking = async (bookingData) => {
    const agent = currentAgent.value || registeredAgents.value[0]
    const agentId = agent?.id || 'AGT-901'

    const payload = {
      is_b2b: true,
      b2b_agent_id: agent?.numericId || agentId,
      package_id: bookingData.packageId || 1,
      package_name: bookingData.packageName || 'برنامج سياحي فاخر',
      customer_name: bookingData.leadPassenger || 'عميل وكيل B2B',
      customer_phone: bookingData.phone || agent?.phone || '+965 22441188',
      guests_count: Number(bookingData.passengersCount) || 2,
      travel_date: bookingData.travelDate || new Date().toISOString().substring(0, 10),
      total_price_kwd: Number(bookingData.regularTotalKWD) || 500,
      payment_method: bookingData.paymentStatus === 'مدفوع من المحفظة' ? 'wallet' : 'bank_transfer',
      notes: `حجز وكالة سياحية B2B: ${agent?.companyName || ''}`
    }

    try {
      const res = await bookingsApi.create(payload)
      const created = res.data?.data || res.data
      if (created) {
        const mapped = {
          id: created.booking_code || created.bookingCode || `B2B-${created.id}`,
          agentId: agentId,
          agentCompany: agent?.companyName || 'وكيل معتمد',
          packageName: bookingData.packageName || created.package_name || 'برنامج سياحي فاخر',
          leadPassenger: bookingData.leadPassenger || created.customer_name,
          passengersCount: Number(bookingData.passengersCount) || 2,
          travelDate: bookingData.travelDate || created.travel_date,
          regularTotalKWD: Number(bookingData.regularTotalKWD) || created.total_price_kwd,
          agentNetTotalKWD: Number(bookingData.agentNetTotalKWD) || created.net_price_kwd,
          agentProfitKWD: Number(bookingData.agentProfitKWD) || (Number(bookingData.regularTotalKWD || 0) - Number(bookingData.agentNetTotalKWD || 0)),
          status: created.status || 'مؤكد',
          paymentStatus: bookingData.paymentStatus || 'مدفوع من المحفظة',
          createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
        }
        b2bBookings.value.unshift(mapped)
        setStored('raseel_b2b_bookings', b2bBookings.value)

        // Deduct wallet if paid via wallet
        if (bookingData.paymentStatus === 'مدفوع من المحفظة') {
          const currentBal = Number(agent?.walletBalanceKWD) || 0
          const net = Number(bookingData.agentNetTotalKWD) || 0
          updateAgent(agentId, { walletBalanceKWD: Math.max(0, currentBal - net) })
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
    setStored('raseel_b2b_bookings', b2bBookings.value)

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
      setStored('raseel_b2b_bookings', b2bBookings.value)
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
