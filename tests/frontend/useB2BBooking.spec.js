import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref } from 'vue'
import { setActivePinia, createPinia } from 'pinia'
import { useB2BBooking } from '../../src/composables/useB2BBooking'
import { quoteB2B, netUnitPrice, formatKwd } from '../../src/utils/pricing'

// UI-02: one quote/payment composable for the customer dashboard and the B2B portal.
const { createAsCustomer } = vi.hoisted(() => ({ createAsCustomer: vi.fn() }))
vi.mock('../../src/services/api.js', () => ({
  b2bApi: { getProfile: vi.fn(() => Promise.reject(new Error('offline'))) },
  bookingsApi: { createAsCustomer }
}))
import { useB2BStore } from '../../src/stores/b2bStore'

const pkg = { id: 7, slug: 'sharm', title: { ar: 'شرم الشيخ' }, priceKWD: 145 }

describe('useB2BBooking', () => {
  it('gives the same figures as the previous inline calculation', () => {
    for (const [price, guests, rate] of [[145, 2, 15], [99.995, 3, 12.5], [1250, 1, 0], [0.333, 7, 33]]) {
      const agent = { commissionRate: rate, walletBalanceKWD: 0 }
      const b = useB2BBooking({ agent, pkg: { ...pkg, priceKWD: price }, guests })
      expect(b.quote.value).toEqual(quoteB2B(price, guests, rate))
      expect(b.netPriceFor(price)).toBe(formatKwd(netUnitPrice(price, rate)))
      expect(b.profitFor(price)).toBe(formatKwd(quoteB2B(price, 1, rate).profit))
    }
  })

  it('reacts to the agent, package and party size', () => {
    const agent = ref({ commissionRate: 15, walletBalanceKWD: 1000 })
    const selected = ref(pkg)
    const guests = ref(2)
    const b = useB2BBooking({ agent, pkg: selected, guests: () => guests.value })
    expect(b.quote.value).toEqual({ total: 290, profit: 43.5, net: 246.5 })
    guests.value = 4
    expect(b.quote.value.total).toBe(580)
    agent.value = { commissionRate: 10, walletBalanceKWD: 1000 }
    expect(b.quote.value.profit).toBe(58)
    selected.value = null
    expect(b.quote.value).toEqual({ total: 0, profit: 0, net: 0 })
  })

  it('pays from the wallet only when the balance covers the net amount', () => {
    const agent = ref({ commissionRate: 15, walletBalanceKWD: 246.5 })
    const b = useB2BBooking({ agent, pkg, guests: 2 })
    expect(b.hasEnoughBalance.value).toBe(true)
    expect(b.paymentMethod.value).toBe('wallet')
    agent.value = { commissionRate: 15, walletBalanceKWD: 246.499 }
    expect(b.paymentMethod.value).toBe('bank_transfer')
    agent.value = null
    expect(b.paymentMethod.value).toBe('bank_transfer')
  })

  it('builds the booking payload including the passenger phone', () => {
    const b = useB2BBooking({ agent: { commissionRate: 15, walletBalanceKWD: 500 }, pkg, guests: 2 })
    expect(b.bookingPayload({ leadPassenger: 'Ali', phone: '+965 1', travelDate: '2026-11-20' })).toEqual({
      packageId: 'sharm', packageName: 'شرم الشيخ', leadPassenger: 'Ali', phone: '+965 1', passengersCount: 2,
      travelDate: '2026-11-20', paymentMethod: 'wallet', regularTotalKWD: 290, agentNetTotalKWD: 246.5, agentProfitKWD: 43.5
    })
  })
})

describe('b2bStore.createB2BBooking with the composable payload', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    createAsCustomer.mockReset().mockResolvedValue({ data: { data: { booking_code: 'B2B-1', status: 'pending' } } })
  })

  it('sends the payment method and the phone typed in the form (B2B portal used to send bank_transfer always)', async () => {
    const b = useB2BBooking({ agent: { commissionRate: 15, walletBalanceKWD: 500 }, pkg, guests: 2 })
    await useB2BStore().createB2BBooking(b.bookingPayload({ leadPassenger: 'Ali', phone: '+965 99', travelDate: '2026-11-20' }))
    expect(createAsCustomer.mock.calls[0][0]).toMatchObject({ payment_method: 'wallet', customer_phone: '+965 99', guests_count: 2, package_id: 'sharm' })
  })

  it('falls back to bank transfer when the wallet is short', async () => {
    const b = useB2BBooking({ agent: { commissionRate: 15, walletBalanceKWD: 10 }, pkg, guests: 2 })
    await useB2BStore().createB2BBooking(b.bookingPayload({ leadPassenger: 'Ali', phone: '+965 99', travelDate: '2026-11-20' }))
    expect(createAsCustomer.mock.calls[0][0].payment_method).toBe('bank_transfer')
  })
})
