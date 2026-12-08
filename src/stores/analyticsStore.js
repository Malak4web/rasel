import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { analyticsApi } from '../services/api.js'
import { tr } from '../i18n'

const MONTHS = [
  { ar: 'يناير', en: 'January' }, { ar: 'فبراير', en: 'February' }, { ar: 'مارس', en: 'March' }, { ar: 'أبريل', en: 'April' },
  { ar: 'مايو', en: 'May' }, { ar: 'يونيو', en: 'June' }, { ar: 'يوليو', en: 'July' }, { ar: 'أغسطس', en: 'August' },
  { ar: 'سبتمبر', en: 'September' }, { ar: 'أكتوبر', en: 'October' }, { ar: 'نوفمبر', en: 'November' }, { ar: 'ديسمبر', en: 'December' }
]

// "2026-03" -> "مارس"
const monthLabel = (ym) => {
  const month = MONTHS[Number(String(ym).split('-')[1]) - 1]
  return month ? tr(month.ar, month.en) : ym
}

export const useAnalyticsStore = defineStore('analytics', () => {
  // Everything here comes from GET /admin/analytics; nothing is pre-filled with sample numbers.
  const loaded = ref(false)
  const loading = ref(false)
  const error = ref('')

  const kpis = ref({
    bookings: null,
    pendingBookings: null,
    revenueKwd: null,
    b2bNetRevenueKwd: null,
    activeAgents: null,
    // No web-analytics source is connected yet; the API returns null for these.
    visitors: null,
    conversionRate: null
  })
  const bookingsByStatus = ref({})
  const monthlyBookings = ref([])
  // Month names are resolved on read so they follow the language toggle
  const monthlyData = computed(() => monthlyBookings.value.map(m => ({ key: m.month, month: monthLabel(m.month), count: m.count })))
  const rawTopPackages = ref([])
  const topPackages = computed(() => rawTopPackages.value.map(p => ({
    name: p.title ? tr(p.title.ar || p.slug, p.title.en || p.title.ar || p.slug) : p.slug,
    bookings: p.bookings
  })))
  const trafficTrackingConnected = ref(false)

  const monthlyMax = computed(() => Math.max(1, ...monthlyData.value.map(m => m.count)))

  const fetchAnalytics = async () => {
    loading.value = true
    error.value = ''
    try {
      const res = await analyticsApi.getDashboard()
      const data = res.data?.data || {}
      kpis.value = {
        bookings: data.total_bookings ?? null,
        pendingBookings: data.pending_bookings ?? null,
        revenueKwd: data.total_revenue_kwd ?? null,
        b2bNetRevenueKwd: data.b2b_net_revenue_kwd ?? null,
        activeAgents: data.active_agents ?? null,
        visitors: data.kpis?.visitors ?? null,
        conversionRate: data.kpis?.conversion_rate ?? null
      }
      bookingsByStatus.value = data.bookings_by_status || {}
      monthlyBookings.value = data.monthly_bookings || []
      rawTopPackages.value = data.top_packages || []
      trafficTrackingConnected.value = Boolean(data.traffic_tracking_connected)
      loaded.value = true
      return { success: true }
    } catch (err) {
      error.value = err.response?.data?.message || tr('تعذر تحميل الإحصائيات من الخادم.', 'Could not load statistics from the server.')
      return { success: false, message: error.value }
    } finally {
      loading.value = false
    }
  }

  return {
    loaded,
    loading,
    error,
    kpis,
    bookingsByStatus,
    monthlyData,
    monthlyMax,
    topPackages,
    trafficTrackingConnected,
    fetchAnalytics
  }
})
