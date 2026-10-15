import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { analyticsApi } from '../services/api.js'

const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']

// "2026-03" -> "مارس"
const monthLabel = (ym) => MONTHS_AR[Number(String(ym).split('-')[1]) - 1] || ym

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
  const monthlyData = ref([])
  const topPackages = ref([])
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
      monthlyData.value = (data.monthly_bookings || []).map(m => ({ key: m.month, month: monthLabel(m.month), count: m.count }))
      topPackages.value = (data.top_packages || []).map(p => ({ name: p.title?.ar || p.slug, bookings: p.bookings }))
      trafficTrackingConnected.value = Boolean(data.traffic_tracking_connected)
      loaded.value = true
      return { success: true }
    } catch (err) {
      error.value = err.response?.data?.message || 'تعذر تحميل الإحصائيات من الخادم.'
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
