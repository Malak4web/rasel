import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { b2bApi } = vi.hoisted(() => ({
  b2bApi: {
    getAll: vi.fn(), getProfile: vi.fn(), topUpWallet: vi.fn(),
    getTopupRequests: vi.fn(), requestTopup: vi.fn(), getAllTopupRequests: vi.fn(), approveTopup: vi.fn(), rejectTopup: vi.fn(),
  },
}))
vi.mock('../../src/services/api.js', () => ({ b2bApi, bookingsApi: { customerBookings: vi.fn() } }))

import { useB2BStore } from '../../src/stores/b2bStore'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  for (const fn of Object.values(b2bApi)) fn.mockReset()
})

describe('FIN-06: customer top-up is a request, not a balance change', () => {
  it('posts amount + transfer reference to the customer endpoint', async () => {
    b2bApi.requestTopup.mockResolvedValue({ data: { data: { id: 1, amount_kwd: 500, transfer_reference: 'TRX-1', status: 'pending' } } })
    const res = await useB2BStore().requestTopup({ amount: 500, transferReference: 'TRX-1' })
    expect(b2bApi.requestTopup).toHaveBeenCalledWith({ amount_kwd: 500, transfer_reference: 'TRX-1', notes: '' })
    expect(b2bApi.topUpWallet).not.toHaveBeenCalled()
    expect(res.success).toBe(true)
  })

  it('does not touch the wallet balance in the browser', async () => {
    const store = useB2BStore()
    store.currentAgent = { id: 'AGT-901', walletBalanceKWD: 100 }
    b2bApi.requestTopup.mockResolvedValue({ data: { data: { id: 1, status: 'pending' } } })
    await store.requestTopup({ amount: 500, transferReference: 'TRX-1' })
    expect(store.currentAgent.walletBalanceKWD).toBe(100)
  })

  it('reports a server error instead of claiming success', async () => {
    b2bApi.requestTopup.mockRejectedValue({ response: { status: 422, data: { message: 'The transfer reference field is required.' } } })
    const res = await useB2BStore().requestTopup({ amount: 500, transferReference: '' })
    expect(res).toMatchObject({ success: false, message: 'The transfer reference field is required.' })
  })

  it('admin approval updates the agency balance from the server response', async () => {
    b2bApi.getAll.mockResolvedValue({ data: { data: [{ id: 1, agent_code: 'AGT-901', wallet_balance_kwd: 100 }] } })
    b2bApi.getAllTopupRequests.mockResolvedValue({ data: { data: [{ id: 7, agent_code: 'AGT-901', status: 'pending' }] } })
    b2bApi.approveTopup.mockResolvedValue({ data: { data: { id: 7, agent_code: 'AGT-901', status: 'approved' }, wallet_balance_kwd: 600 } })
    const store = useB2BStore()
    await store.fetchAgents()
    await store.fetchTopupRequests({ admin: true, status: 'pending' })
    await store.reviewTopup(7, true)
    expect(store.registeredAgents[0].walletBalanceKWD).toBe(600)
    expect(store.topupRequests[0].status).toBe('approved')
  })
})
