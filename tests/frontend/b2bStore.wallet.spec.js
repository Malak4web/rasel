import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { b2bApi } = vi.hoisted(() => ({
  b2bApi: { getAll: vi.fn(), getProfile: vi.fn(), create: vi.fn(), update: vi.fn(), updateCommission: vi.fn(), topUpWallet: vi.fn(), delete: vi.fn() },
}))
vi.mock('../../src/services/api.js', () => ({ b2bApi, bookingsApi: { customerBookings: vi.fn(), createAsCustomer: vi.fn() } }))

import { useB2BStore } from '../../src/stores/b2bStore'

const serverAgent = (over = {}) => ({ id: 1, agent_code: 'AGT-901', company_name: 'Al Ofok', wallet_balance_kwd: 1000, commission_rate: 15, status: 'معتمد', ...over })

async function storeWithAgent() {
  b2bApi.getAll.mockResolvedValue({ data: { data: [serverAgent()] } })
  const store = useB2BStore()
  await store.fetchAgents()
  return store
}

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  for (const fn of Object.values(b2bApi)) fn.mockReset()
})

describe('FIN-05: the frontend sends wallet movements, never a final balance', () => {
  it('a top-up sends type + amount + reason to the wallet endpoint', async () => {
    const store = await storeWithAgent()
    b2bApi.topUpWallet.mockResolvedValue({ data: { data: serverAgent({ wallet_balance_kwd: 1250 }), wallet_balance_kwd: 1250 } })

    await store.adjustWallet('AGT-901', { type: 'credit', amount: 250, description: 'Bank transfer #7' })

    expect(b2bApi.topUpWallet).toHaveBeenCalledWith(1, { type: 'credit', amount: 250, description: 'Bank transfer #7' })
    expect(b2bApi.update).not.toHaveBeenCalled()
  })

  it('the shown balance is the one the server returned', async () => {
    const store = await storeWithAgent()
    // Another admin topped up in parallel: the server's answer already includes both movements.
    b2bApi.topUpWallet.mockResolvedValue({ data: { data: serverAgent({ wallet_balance_kwd: 1500 }), wallet_balance_kwd: 1500 } })

    const res = await store.adjustWallet('AGT-901', { type: 'credit', amount: 250, description: 'x' })

    expect(res.balance).toBe(1500)
    expect(store.registeredAgents[0].walletBalanceKWD).toBe(1500)
  })

  it('profile edits never include wallet_balance_kwd', async () => {
    const store = await storeWithAgent()
    b2bApi.update.mockResolvedValue({ data: { data: serverAgent({ company_name: 'Renamed' }) } })

    await store.updateAgent('AGT-901', { companyName: 'Renamed', walletBalanceKWD: 50000 })

    expect(b2bApi.update.mock.calls[0][1]).not.toHaveProperty('wallet_balance_kwd')
    expect(store.registeredAgents[0].walletBalanceKWD).toBe(1000)
  })

  it('a refused movement leaves the balance untouched and reports the error', async () => {
    const store = await storeWithAgent()
    b2bApi.topUpWallet.mockRejectedValue({ response: { status: 422, data: { message: 'Insufficient wallet balance' } } })

    const res = await store.adjustWallet('AGT-901', { type: 'debit', amount: 99999, description: 'x' })

    expect(res).toMatchObject({ success: false, message: 'Insufficient wallet balance' })
    expect(store.registeredAgents[0].walletBalanceKWD).toBe(1000)
  })

  it('uses the numeric id for API calls (agent codes break the unique-email rule)', async () => {
    const store = await storeWithAgent()
    b2bApi.update.mockResolvedValue({ data: { data: serverAgent() } })
    await store.updateAgent('AGT-901', { status: 'موقوف' })
    expect(b2bApi.update.mock.calls[0][0]).toBe(1)
  })

  it('there is no "set exact balance" function any more', () => {
    expect(useB2BStore().setWalletBalance).toBeUndefined()
  })
})

describe('FE-02 / FE-07: agency mutations report the server answer, no local fallback', () => {
  it('a failed create does not invent a local AGT-9xx agency', async () => {
    const store = useB2BStore()
    b2bApi.create.mockRejectedValue({ response: { status: 422, data: { message: 'The email has already been taken.' } } })

    const res = await store.addAgent({ companyName: 'X', contactPerson: 'Y', email: 'dup@x.com', phone: '1' })

    expect(res.success).toBe(false)
    expect(store.registeredAgents).toHaveLength(0)
  })

  it('a failed delete keeps the agency in the list', async () => {
    const store = await storeWithAgent()
    b2bApi.delete.mockRejectedValue({ response: { status: 403, data: { message: 'Forbidden.' } } })

    const res = await store.deleteAgent('AGT-901')

    expect(res.success).toBe(false)
    expect(store.registeredAgents).toHaveLength(1)
  })
})
