import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { createAsCustomer, publicCreate } = vi.hoisted(() => ({ createAsCustomer: vi.fn(), publicCreate: vi.fn() }))
vi.mock('../../src/services/api.js', () => ({
  b2bApi: { getProfile: vi.fn(() => Promise.reject(new Error('offline'))), getAll: vi.fn(() => Promise.reject(new Error('offline'))) },
  bookingsApi: { create: publicCreate, createAsCustomer, customerBookings: vi.fn(() => Promise.reject(new Error('offline'))) },
}))

import { useB2BStore } from '../../src/stores/b2bStore'

describe('b2bStore.createB2BBooking (SEC-02 / SEC-03)', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    createAsCustomer.mockReset()
    publicCreate.mockReset()
  })

  it('uses the authenticated customer endpoint, never the public one', async () => {
    createAsCustomer.mockResolvedValue({ data: { data: { booking_code: 'B2B-ABC', status: 'مؤكد', payment_status: 'مدفوع من المحفظة', total_price_kwd: 290, net_price_kwd: 246.5, agent_profit_kwd: 43.5 } } })
    await useB2BStore().createB2BBooking({ packageId: 'sharm-el-sheikh-luxury', leadPassenger: 'A', passengersCount: 2, paymentStatus: 'مدفوع من المحفظة' })
    expect(createAsCustomer).toHaveBeenCalledTimes(1)
    expect(publicCreate).not.toHaveBeenCalled()
  })

  it('does not send agent id, price, status or payment status', async () => {
    createAsCustomer.mockResolvedValue({ data: { data: { booking_code: 'B2B-ABC', status: 'قيد المراجعة' } } })
    await useB2BStore().createB2BBooking({ packageId: 'sharm-el-sheikh-luxury', regularTotalKWD: 0, agentNetTotalKWD: 0, status: 'مؤكد', paymentStatus: 'مدفوع من المحفظة' })
    const payload = createAsCustomer.mock.calls[0][0]
    for (const key of ['b2b_agent_id', 'is_b2b', 'total_price_kwd', 'net_price_kwd', 'status', 'payment_status']) {
      expect(payload).not.toHaveProperty(key)
    }
    expect(payload.package_id).toBe('sharm-el-sheikh-luxury')
    expect(payload.payment_method).toBe('wallet')
  })

  it('takes totals and status from the server response', async () => {
    createAsCustomer.mockResolvedValue({ data: { data: { booking_code: 'B2B-XYZ', status: 'قيد المراجعة', payment_status: 'في انتظار التحويل', total_price_kwd: 290, net_price_kwd: 246.5, agent_profit_kwd: 43.5 } } })
    const { booking } = await useB2BStore().createB2BBooking({ regularTotalKWD: 1, agentNetTotalKWD: 1, paymentStatus: 'مدفوع من المحفظة' })
    expect(booking).toMatchObject({ id: 'B2B-XYZ', status: 'قيد المراجعة', regularTotalKWD: 290, agentNetTotalKWD: 246.5, agentProfitKWD: 43.5 })
  })
})
