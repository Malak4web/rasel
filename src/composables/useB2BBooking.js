import { computed, toValue } from 'vue'
import { quoteB2B, netUnitPrice, formatKwd } from '../utils/pricing'

/**
 * Agency booking quote shared by the customer dashboard and the B2B portal.
 * The server re-prices and decides the final status; this only mirrors it so the
 * agency sees what its wallet will be charged and which payment route is used.
 *
 * @param {object} opts
 * @param {import('vue').MaybeRefOrGetter<object|null>} opts.agent   current agency (commissionRate, walletBalanceKWD)
 * @param {import('vue').MaybeRefOrGetter<object|null>} opts.pkg     selected package (priceKWD, slug, id, title)
 * @param {import('vue').MaybeRefOrGetter<number>}      opts.guests  party size
 */
export function useB2BBooking({ agent, pkg, guests }) {
  const commissionRate = computed(() => Number(toValue(agent)?.commissionRate) || 0)
  const walletBalance = computed(() => Number(toValue(agent)?.walletBalanceKWD) || 0)

  const quote = computed(() => quoteB2B(toValue(pkg)?.priceKWD || 0, Number(toValue(guests)) || 1, commissionRate.value))

  // Pay from the wallet when it covers the net amount; otherwise the booking waits for a bank transfer.
  const hasEnoughBalance = computed(() => walletBalance.value >= quote.value.net)
  const paymentMethod = computed(() => (hasEnoughBalance.value ? 'wallet' : 'bank_transfer'))

  // Per-person figures for catalog cards, formatted to 3 decimals like the invoice.
  const netPriceFor = (price) => formatKwd(netUnitPrice(price, commissionRate.value))
  const profitFor = (price) => formatKwd(quoteB2B(price, 1, commissionRate.value).profit)

  /** Payload for b2bStore.createB2BBooking. */
  const bookingPayload = ({ leadPassenger, phone, travelDate }) => {
    const p = toValue(pkg)
    return {
      packageId: p?.slug || p?.id,
      packageName: p?.title?.ar || p?.title,
      leadPassenger,
      phone,
      passengersCount: Number(toValue(guests)) || 1,
      travelDate,
      paymentMethod: paymentMethod.value,
      regularTotalKWD: quote.value.total,
      agentNetTotalKWD: quote.value.net,
      agentProfitKWD: quote.value.profit
    }
  }

  return { commissionRate, walletBalance, quote, hasEnoughBalance, paymentMethod, netPriceFor, profitFor, bookingPayload }
}
