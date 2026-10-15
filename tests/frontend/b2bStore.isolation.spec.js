import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { customerBookings, getProfile } = vi.hoisted(() => ({ customerBookings: vi.fn(), getProfile: vi.fn() }))
vi.mock('../../src/services/api.js', () => ({
  b2bApi: { getProfile, getAll: vi.fn() },
  bookingsApi: { customerBookings, createAsCustomer: vi.fn() },
  authApi: { login: vi.fn(), logout: vi.fn(), me: vi.fn() },
  usersApi: {},
}))

import { useB2BStore } from '../../src/stores/b2bStore'
import { useAuthStore } from '../../src/stores/authStore'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  customerBookings.mockReset()
  getProfile.mockReset()
})

describe('SEC-11: B2B portal shows only the signed-in agency', () => {
  it('starts with no agency and no bookings (no bundled AGT-901 demo data)', () => {
    const b2b = useB2BStore()
    expect(b2b.currentAgent).toBeNull()
    expect(b2b.b2bBookings).toEqual([])
    expect(b2b.registeredAgents).toEqual([])
  })

  it('ignores agencies/bookings left in localStorage by an earlier session', () => {
    localStorage.setItem('raseel_current_agent', JSON.stringify({ id: 'AGT-902' }))
    localStorage.setItem('raseel_b2b_bookings', JSON.stringify([{ id: 'B2B-8804', agentId: 'AGT-902' }]))
    const b2b = useB2BStore()
    expect(b2b.currentAgent).toBeNull()
    expect(b2b.b2bBookings).toEqual([])
  })

  it('replaces bookings with the server list, even when it is empty', async () => {
    customerBookings.mockResolvedValueOnce({ data: { data: [{ id: 1, booking_code: 'B2B-AAA' }] } })
    const b2b = useB2BStore()
    await b2b.fetchCustomerBookings()
    expect(b2b.b2bBookings.map(b => b.id)).toEqual(['B2B-AAA'])

    customerBookings.mockResolvedValueOnce({ data: { data: [] } })
    await b2b.fetchCustomerBookings()
    expect(b2b.b2bBookings).toEqual([])
  })

  it('does not write portal data to localStorage', async () => {
    customerBookings.mockResolvedValue({ data: { data: [{ id: 1, booking_code: 'B2B-AAA' }] } })
    getProfile.mockResolvedValue({ data: { data: { agent: { agent_code: 'AGT-905', company_name: 'X' } } } })
    const b2b = useB2BStore()
    await b2b.fetchB2bProfile()
    await b2b.fetchCustomerBookings()
    expect(localStorage.getItem('raseel_b2b_bookings')).toBeNull()
    expect(localStorage.getItem('raseel_current_agent')).toBeNull()
  })

  it('wipes the previous agency when the session ends', async () => {
    customerBookings.mockResolvedValue({ data: { data: [{ id: 1, booking_code: 'B2B-AAA' }] } })
    const b2b = useB2BStore()
    await b2b.fetchCustomerBookings()
    useAuthStore().clearSession()
    expect(b2b.b2bBookings).toEqual([])
    expect(b2b.currentAgent).toBeNull()
  })
})
