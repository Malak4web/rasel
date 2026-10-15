import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { analyticsApi } = vi.hoisted(() => ({ analyticsApi: { getDashboard: vi.fn() } }))
vi.mock('../../src/services/api.js', () => ({ analyticsApi }))

import { useAnalyticsStore } from '../../src/stores/analyticsStore'

beforeEach(() => {
  setActivePinia(createPinia())
  analyticsApi.getDashboard.mockReset()
})

describe('BE-15 / FE-15: analytics come from the API only', () => {
  it('starts empty instead of showing sample numbers (48.2K, 2.7%, 1,284)', () => {
    const store = useAnalyticsStore()
    expect(store.kpis.visitors).toBeNull()
    expect(store.kpis.conversionRate).toBeNull()
    expect(store.kpis.bookings).toBeNull()
    expect(store.monthlyData).toEqual([])
    expect(store.topPackages).toEqual([])
  })

  it('fills every card from the server response', async () => {
    analyticsApi.getDashboard.mockResolvedValue({ data: { data: {
      total_bookings: 12, pending_bookings: 3, total_revenue_kwd: 1450.5, b2b_net_revenue_kwd: 900, active_agents: 4,
      bookings_by_status: { pending: 3, confirmed: 8, completed: 0, cancelled: 1 },
      monthly_bookings: [{ month: '2026-09', count: 5 }, { month: '2026-10', count: 7 }],
      top_packages: [{ slug: 'x', title: { ar: 'شرم' }, bookings: 7 }],
      kpis: { visitors: null, conversion_rate: null }, traffic_tracking_connected: false
    } } })
    const store = useAnalyticsStore()
    await store.fetchAnalytics()
    expect(store.kpis).toMatchObject({ bookings: 12, revenueKwd: 1450.5, activeAgents: 4, visitors: null })
    expect(store.monthlyData).toEqual([{ key: '2026-09', month: 'سبتمبر', count: 5 }, { key: '2026-10', month: 'أكتوبر', count: 7 }])
    expect(store.monthlyMax).toBe(7)
    expect(store.topPackages).toEqual([{ name: 'شرم', bookings: 7 }])
  })

  it('reports an API failure instead of silently keeping placeholders', async () => {
    analyticsApi.getDashboard.mockRejectedValue({ response: { status: 403, data: { message: 'Forbidden.' } } })
    const store = useAnalyticsStore()
    const res = await store.fetchAnalytics()
    expect(res.success).toBe(false)
    expect(store.error).toBe('Forbidden.')
    expect(store.kpis.bookings).toBeNull()
  })
})
