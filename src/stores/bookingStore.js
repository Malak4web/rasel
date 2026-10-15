import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { bookingsApi } from '../services/api.js'
import { toBookingStatus } from '../utils/statuses.js'

const initialInquiries = [
  {
    id: 'INQ-1082',
    customerName: 'فهد العازمي',
    phone: '+965 99887766',
    email: 'fahad@example.com',
    destination: 'شرم الشيخ - 5 أيام',
    travelersCount: 4,
    travelDate: '2026-11-05',
    totalPriceKWD: 580,
    status: 'confirmed',
    date: '2026-10-12 14:30',
    notes: 'يفضل غرفة مطلة على البحر وطابق علوي'
  },
  {
    id: 'INQ-1083',
    customerName: 'منى الهاجري',
    phone: '+965 55443322',
    email: 'muna@example.com',
    destination: 'إسطنبول والبوسفور - 7 أيام',
    travelersCount: 2,
    travelDate: '2026-11-12',
    totalPriceKWD: 440,
    status: 'pending',
    date: '2026-10-13 09:15',
    notes: 'طلب استقبال VIP بسيارة مرسيدس'
  },
  {
    id: 'INQ-1084',
    customerName: 'عبدالله الشمري',
    phone: '+965 66778899',
    email: 'abdullah@example.com',
    destination: 'جورجيا وتبليسي - 6 أيام',
    travelersCount: 3,
    travelDate: '2026-11-25',
    totalPriceKWD: 510,
    status: 'pending',
    date: '2026-10-13 11:40',
    notes: 'رحلة عائلية مع أطفال'
  }
]

export const useBookingStore = defineStore('booking', () => {
  const isModalOpen = ref(false)
  const selectedPackage = ref(null)
  const loading = ref(false)

  // Load from syncStorage if exists, otherwise initialInquiries
  const recentInquiries = ref(getStored('raseel_bookings', initialInquiries))
  const customerBookings = ref([])

  // Listen for cross-tab and intra-window updates
  onSync('raseel_bookings', (newList) => {
    if (Array.isArray(newList)) {
      recentInquiries.value = newList
    }
  })

  const pendingCount = computed(() => {
    return recentInquiries.value.filter(i => i.status === 'pending').length
  })

  const openBookingModal = (pkg = null) => {
    selectedPackage.value = pkg
    isModalOpen.value = true
  }

  const closeBookingModal = () => {
    isModalOpen.value = false
    selectedPackage.value = null
  }

  // Normalize backend booking to frontend inquiry shape
  const normalizeBooking = (b) => {
    return {
      id: b.booking_code || b.bookingCode || `INQ-${b.id}`,
      numericId: b.id,
      customerName: b.customer_name || b.customerName || '',
      phone: b.customer_phone || b.customerPhone || '',
      email: b.customer_email || b.customerEmail || '',
      destination: b.package_name || b.packageName || b.package?.title?.ar || 'برنامج سياحي فاخر',
      packageId: b.package_id || b.packageId,
      travelersCount: Number(b.guests_count || b.guestsCount) || 1,
      travelDate: b.travel_date || b.travelDate || '',
      totalPriceKWD: Number(b.total_price_kwd || b.totalPriceKWD) || 0,
      netPriceKWD: Number(b.net_price_kwd || b.netPriceKWD) || 0,
      status: toBookingStatus(b.status) || 'pending',
      paymentStatus: b.payment_status || b.paymentStatus || '',
      date: b.created_at?.substring(0, 16) || new Date().toISOString().substring(0, 16),
      notes: b.notes || 'طلب مباشر من الموقع'
    }
  }

  // Live API: Fetch admin bookings from GET /api/v1/admin/bookings
  const fetchInquiries = async () => {
    loading.value = true
    try {
      const res = await bookingsApi.getAll()
      const list = res.data?.data || res.data
      if (Array.isArray(list) && list.length > 0) {
        recentInquiries.value = list.map(normalizeBooking)
        setStored('raseel_bookings', recentInquiries.value)
      }
      return recentInquiries.value
    } catch (err) {
      console.warn('Could not fetch inquiries from API, using cached data:', err.message)
      return recentInquiries.value
    } finally {
      loading.value = false
    }
  }

  // Live API: Fetch customer bookings from GET /api/v1/customer/bookings
  const fetchCustomerBookings = async () => {
    loading.value = true
    try {
      const res = await bookingsApi.customerBookings()
      const list = res.data?.data || res.data
      if (Array.isArray(list)) {
        customerBookings.value = list.map(normalizeBooking)
      }
      return customerBookings.value
    } catch (err) {
      console.warn('Could not fetch customer bookings from API:', err.message)
      return customerBookings.value
    } finally {
      loading.value = false
    }
  }

  // Live API: Create Booking inquiry via POST /api/v1/bookings
  const createBooking = async (inquiryData) => {
    const payload = {
      package_id: inquiryData.packageId || 1,
      package_name: inquiryData.destination || 'برنامج سياحي فاخر',
      customer_name: inquiryData.customerName,
      customer_phone: inquiryData.phone,
      customer_email: inquiryData.email,
      guests_count: Number(inquiryData.travelersCount) || 1,
      travel_date: inquiryData.travelDate,
      total_price_kwd: Number(inquiryData.totalPriceKWD) || 150 * (Number(inquiryData.travelersCount) || 1),
      notes: inquiryData.notes || 'طلب مباشر من الموقع الإلكتروني'
    }

    try {
      const res = await bookingsApi.create(payload)
      const created = res.data?.data || res.data
      if (created) {
        const mapped = normalizeBooking(created)
        recentInquiries.value.unshift(mapped)
        setStored('raseel_bookings', recentInquiries.value)
        return mapped
      }
    } catch (err) {
      console.warn('API booking inquiry creation failed, using local fallback:', err.message)
    }

    const newInquiry = {
      id: `INQ-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'pending',
      totalPriceKWD: inquiryData.totalPriceKWD || 150 * (inquiryData.travelersCount || 1),
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      notes: inquiryData.notes || 'طلب مباشر من الموقع الإلكتروني',
      ...inquiryData
    }
    recentInquiries.value.unshift(newInquiry)
    setStored('raseel_bookings', recentInquiries.value)
    return newInquiry
  }

  // Alias submitInquiry -> createBooking
  const submitInquiry = createBooking

  // Live API: Update status via PATCH /api/v1/admin/bookings/{id}/status
  const updateInquiryStatus = async (id, newStatus, paymentStatus = null) => {
    const inq = recentInquiries.value.find(i => i.id === id || String(i.numericId) === String(id))
    if (inq) {
      inq.status = newStatus
      if (paymentStatus) inq.paymentStatus = paymentStatus
      setStored('raseel_bookings', recentInquiries.value)
    }

    try {
      const targetId = inq?.numericId || id
      await bookingsApi.updateStatus(targetId, {
        status: newStatus,
        payment_status: paymentStatus || undefined
      })
    } catch (err) {
      console.warn('API booking status update failed:', err.message)
    }

    return inq
  }

  // Live API: Delete inquiry via DELETE /api/v1/admin/bookings/{id}
  const deleteInquiry = async (id) => {
    const inq = recentInquiries.value.find(i => i.id === id || String(i.numericId) === String(id))
    try {
      const targetId = inq?.numericId || id
      await bookingsApi.delete(targetId)
    } catch (err) {
      console.warn('API booking delete failed:', err.message)
    }

    const idx = recentInquiries.value.findIndex(i => i.id === id || String(i.numericId) === String(id))
    if (idx !== -1) {
      recentInquiries.value.splice(idx, 1)
      setStored('raseel_bookings', recentInquiries.value)
      return true
    }
    return false
  }

  return {
    isModalOpen,
    selectedPackage,
    recentInquiries,
    customerBookings,
    pendingCount,
    loading,
    fetchInquiries,
    fetchCustomerBookings,
    openBookingModal,
    closeBookingModal,
    createBooking,
    submitInquiry,
    updateInquiryStatus,
    deleteInquiry
  }
})
