import { ref, computed } from 'vue'
import { bookingStatusLabel } from '../../../utils/statuses'
import { tr } from '../../../i18n'

// Admin dashboard: bookings (split out of AdminDashboardView.vue)
export function useAdminBookings(ctx) {
  const { b2bStore, bookingStore, report } = ctx

  const bookingSection = ref('inquiries') // 'inquiries' | 'b2b'

  const bookingStatusFilter = ref('الكل')

  const bookingSearch = ref('')

  const selectedB2BVoucher = ref(null)

  const showB2BVoucherModal = ref(false)

  // Bookings (Travelers Inquiries & B2B Bookings)
  const filteredInquiries = computed(() => {
    return bookingStore.recentInquiries.filter(i => {
      if (bookingStatusFilter.value !== 'الكل' && i.status !== bookingStatusFilter.value) {
        return false
      }
      if (bookingSearch.value) {
        const q = bookingSearch.value.toLowerCase()
        const matchName = i.customerName?.toLowerCase().includes(q)
        const matchPhone = i.phone?.includes(q)
        const matchDest = i.destination?.toLowerCase().includes(q)
        const matchId = i.id?.toLowerCase().includes(q)
        return matchName || matchPhone || matchDest || matchId
      }
      return true
    })
  })

  const filteredB2BBookings = computed(() => {
    return b2bStore.b2bBookings.filter(b => {
      if (bookingStatusFilter.value !== 'الكل' && b.status !== bookingStatusFilter.value) {
        return false
      }
      if (bookingSearch.value) {
        const q = bookingSearch.value.toLowerCase()
        const matchId = b.id?.toLowerCase().includes(q)
        const matchComp = b.agentCompany?.toLowerCase().includes(q)
        const matchPax = b.leadPassenger?.toLowerCase().includes(q)
        const matchPkg = b.packageName?.toLowerCase().includes(q)
        return matchId || matchComp || matchPax || matchPkg
      }
      return true
    })
  })

  const changeB2BBookingStatus = async (bookingId, newStatus) => {
    report(await b2bStore.updateBookingStatus(bookingId, newStatus), tr(`تم تحديث حالة حجز الوكيل (${bookingId}) إلى ${bookingStatusLabel(newStatus)}`, `Agent booking (${bookingId}) status updated to ${bookingStatusLabel(newStatus)}`), tr('حجوزات B2B', 'B2B Bookings'))
  }

  const viewB2BVoucher = (booking) => {
    selectedB2BVoucher.value = booking
    showB2BVoucherModal.value = true
  }

  const printB2BVoucher = () => {
    window.print()
  }

  const changeInquiryStatus = async (id, newStatus) => {
    report(await bookingStore.updateInquiryStatus(id, newStatus), tr(`تم تحديث حالة الحجز (${id}) إلى ${bookingStatusLabel(newStatus)}`, `Booking (${id}) status updated to ${bookingStatusLabel(newStatus)}`), tr('إدارة الحجوزات', 'Bookings Management'))
  }

  const markContactMessageHandled = async (msg) => {
    report(await bookingStore.markContactHandled(msg.id), tr('تم تحديد رسالة التواصل كمقروءة ومعالجة', 'Contact message marked as handled'), tr('رسائل التواصل', 'Contact Messages'))
  }

  return { bookingSection, bookingStatusFilter, bookingSearch, selectedB2BVoucher, showB2BVoucherModal, filteredInquiries, filteredB2BBookings, changeB2BBookingStatus, viewB2BVoucher, printB2BVoucher, changeInquiryStatus, markContactMessageHandled }
}
