import { defineStore } from 'pinia'
import { ref } from 'vue'
import { analyticsApi } from '../services/api.js'

export const useAnalyticsStore = defineStore('analytics', () => {
  // Key KPIs from Proposal Page 5
  const kpis = ref({
    visitors: '48.2K',
    visitorsGrowth: '+18%',
    bookings: '1,284',
    bookingsGrowth: '+24%',
    conversionRate: '2.7%',
    conversionGrowth: '+0.4%',
    activeAgents: '37',
    activeAgentsGrowth: '+9'
  })

  // Traffic Sources
  const trafficSources = ref([
    { name: 'جوجل (عضوي ومباشر)', enName: 'Google Search', percent: 46, color: '#3B82F6' },
    { name: 'وسائل التواصل الاجتماعي', enName: 'Social Media', percent: 28, color: '#EC4899' },
    { name: 'زيارات مباشرة', enName: 'Direct Traffic', percent: 16, color: '#10B981' },
    { name: 'حملات إعلانية مدفوعة', enName: 'Paid Ads', percent: 10, color: '#F59E0B' }
  ])

  // Top Performing Packages
  const topPackages = ref([
    { name: 'شرم الشيخ - 5 أيام', bookings: 92, score: 98 },
    { name: 'الغردقة - 4 أيام', bookings: 76, score: 85 },
    { name: 'إسطنبول - 7 أيام', bookings: 61, score: 74 },
    { name: 'الأقصر وأسوان كروز', bookings: 48, score: 62 },
    { name: 'دبي - 5 أيام', bookings: 41, score: 55 }
  ])

  // Monthly bookings chart
  const monthlyData = ref([
    { month: 'يناير', count: 68 },
    { month: 'فبراير', count: 82 },
    { month: 'مارس', count: 95 },
    { month: 'أبريل', count: 110 },
    { month: 'مايو', count: 125 },
    { month: 'يونيو', count: 140 },
    { month: 'يوليو', count: 165 },
    { month: 'أغسطس', count: 180 },
    { month: 'سبتمبر', count: 145 },
    { month: 'أكتوبر', count: 130 },
    { month: 'نوفمبر', count: 115 },
    { month: 'ديسمبر', count: 135 }
  ])

  // SEO Snippet Preview settings
  const seoConfig = ref({
    siteTitle: 'شركة رسيل للسياحة والسفر | حجز رحلات وفنادق وطيران من الكويت',
    siteUrl: 'https://raseeltravels.com.kw',
    metaDescription: 'اكتشف أرقى العروض السياحية وحجوزات الطيران والفنادق مع شركة رسيل للسياحة والسفر في الكويت. برامج سياحية متكاملة، وبوابة خاصة للوكلاء B2B بأسعار تنافسية.',
    rating: 4.9,
    reviewsCount: 312,
    startingPrice: '145 د.ك'
  })

  // Live API: Fetch analytics dashboard data
  const fetchAnalytics = async () => {
    try {
      const res = await analyticsApi.getDashboard()
      const data = res.data?.data || res.data
      if (data && data.kpis) {
        if (data.kpis.bookings) kpis.value.bookings = String(data.kpis.bookings)
        if (data.kpis.active_agents) kpis.value.activeAgents = String(data.kpis.active_agents)
      }
    } catch (err) {
      console.warn('Could not fetch analytics from API:', err.message)
    }
  }

  return {
    kpis,
    trafficSources,
    topPackages,
    monthlyData,
    seoConfig,
    fetchAnalytics
  }
})
