import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { bookingsApi, contactApi } from '../services/api.js'
import { toBookingStatus } from '../utils/statuses.js'
import { apiFailure } from './helpers/resource.js'
import { tr } from '../i18n'

export const useBookingStore = defineStore('booking', () => {
  const isModalOpen = ref(false)
  const selectedPackage = ref(null)
  const loading = ref(false)
  const error = ref('')

  // Server data only (no sample inquiries, no localStorage copy).
  const recentInquiries = ref([])
  const customerBookings = ref([])
  const contactMessages = ref([])

  if (typeof window !== 'undefined') {
    window.addEventListener('raseel_session_cleared', () => {
      recentInquiries.value = []
      customerBookings.value = []
      contactMessages.value = []
      error.value = ''
    })
  }

  const pendingCount = computed(() => recentInquiries.value.filter(i => i.status === 'pending').length)

  const openBookingModal = (pkg = null) => {
    selectedPackage.value = pkg
    isModalOpen.value = true
  }

  const closeBookingModal = () => {
    isModalOpen.value = false
    selectedPackage.value = null
  }

  // Normalize backend booking to frontend inquiry shape
  const normalizeBooking = (b) => ({
    id: b.booking_code || b.bookingCode || `INQ-${b.id}`,
    numericId: b.id,
    customerName: b.customer_name || b.customerName || '',
    phone: b.customer_phone || b.customerPhone || '',
    email: b.customer_email || b.customerEmail || '',
    destination: b.package_name || b.packageName || (b.package?.title ? tr(b.package.title.ar, b.package.title.en) : tr('رحلة مخصصة', 'Custom Trip')),
    packageId: b.package_id || b.packageId,
    travelersCount: Number(b.guests_count || b.guestsCount) || 1,
    travelDate: b.travel_date || b.travelDate || '',
    totalPriceKWD: Number(b.total_price_kwd ?? b.totalPriceKWD) || 0,
    netPriceKWD: Number(b.net_price_kwd ?? b.netPriceKWD) || 0,
    status: toBookingStatus(b.status) || 'pending',
    paymentStatus: b.payment_status || b.paymentStatus || '',
    date: b.created_at?.replace('T', ' ').substring(0, 16) || '',
    notes: b.notes || ''
  })

  const findInquiry = (id) => recentInquiries.value.find(i => i.id === id || String(i.numericId) === String(id))

  // GET /admin/bookings?is_b2b=0 (individual inquiries only; B2B bookings live in b2bStore)
  const fetchInquiries = async () => {
    loading.value = true
    error.value = ''
    try {
      const res = await bookingsApi.getAll({ is_b2b: 0 })
      const list = res.data?.data
      recentInquiries.value = Array.isArray(list) ? list.map(normalizeBooking) : []
      return { success: true }
    } catch (err) {
      const failure = apiFailure(err, tr('تعذر تحميل الحجوزات.', 'Could not load bookings.'))
      error.value = failure.message
      return failure
    } finally {
      loading.value = false
    }
  }

  // GET /customer/bookings
  const fetchCustomerBookings = async () => {
    try {
      const res = await bookingsApi.customerBookings()
      const list = res.data?.data
      customerBookings.value = Array.isArray(list) ? list.map(normalizeBooking) : []
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحميل حجوزاتك.', 'Could not load your bookings.'))
    }
  }

  // POST /bookings. The server prices the trip from the catalog and returns the booking reference.
  // There is no local fallback: an inquiry that never reached the server must not look submitted.
  const createBooking = async (inquiryData) => {
    const payload = {
      package_id: inquiryData.packageId || undefined,
      package_name: inquiryData.packageId ? undefined : (inquiryData.destination || 'رحلة مخصصة'),
      customer_name: inquiryData.customerName,
      customer_phone: inquiryData.phone,
      customer_email: inquiryData.email || undefined,
      guests_count: Number(inquiryData.travelersCount) || 1,
      travel_date: inquiryData.travelDate || undefined,
      notes: inquiryData.notes || undefined
    }

    try {
      const res = await bookingsApi.create(payload)
      const booking = normalizeBooking(res.data?.data)
      return { success: true, booking, reference: booking.id }
    } catch (err) {
      return apiFailure(err, tr('تعذر إرسال الطلب. حاول مرة أخرى أو تواصل معنا عبر الواتساب.', 'Could not send your request. Please try again or contact us on WhatsApp.'))
    }
  }

  const submitInquiry = createBooking

  // POST /contact-messages: "contact us" messages are not bookings.
  const sendContactMessage = async ({ name, phone, email, subject, message }) => {
    try {
      const res = await contactApi.send({ name, phone, email: email || undefined, subject: subject || undefined, message })
      return { success: true, reference: res.data?.data?.reference }
    } catch (err) {
      return apiFailure(err, tr('تعذر إرسال الرسالة. حاول مرة أخرى أو تواصل معنا عبر الواتساب.', 'Could not send your message. Please try again or contact us on WhatsApp.'))
    }
  }

  const fetchContactMessages = async () => {
    try {
      const res = await contactApi.getAll()
      contactMessages.value = res.data?.data || []
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحميل رسائل التواصل.', 'Could not load contact messages.'))
    }
  }

  const markContactHandled = async (id) => {
    try {
      const res = await contactApi.markHandled(id)
      const idx = contactMessages.value.findIndex(m => m.id === id)
      if (idx !== -1) contactMessages.value[idx] = res.data?.data
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحديث الرسالة.', 'Could not update the message.'))
    }
  }

  // PATCH /admin/bookings/{id}/status — the list changes only after the server accepted it.
  const updateInquiryStatus = async (id, newStatus, paymentStatus = null) => {
    const inq = findInquiry(id)
    try {
      const res = await bookingsApi.updateStatus(inq?.numericId || id, {
        status: newStatus,
        payment_status: paymentStatus || undefined
      })
      const updated = normalizeBooking(res.data?.data)
      const idx = recentInquiries.value.findIndex(i => i.numericId === updated.numericId)
      if (idx !== -1) recentInquiries.value[idx] = updated
      return { success: true, booking: updated }
    } catch (err) {
      return apiFailure(err, tr('تعذر تحديث حالة الحجز.', 'Could not update the booking status.'))
    }
  }

  // DELETE /admin/bookings/{id}
  const deleteInquiry = async (id) => {
    const inq = findInquiry(id)
    try {
      await bookingsApi.delete(inq?.numericId || id)
      recentInquiries.value = recentInquiries.value.filter(i => i !== inq)
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر حذف الحجز.', 'Could not delete the booking.'))
    }
  }

  return {
    isModalOpen,
    selectedPackage,
    recentInquiries,
    customerBookings,
    contactMessages,
    pendingCount,
    loading,
    error,
    fetchInquiries,
    fetchCustomerBookings,
    openBookingModal,
    closeBookingModal,
    createBooking,
    submitInquiry,
    sendContactMessage,
    fetchContactMessages,
    markContactHandled,
    updateInquiryStatus,
    deleteInquiry
  }
})
