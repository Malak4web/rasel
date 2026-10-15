// B2B pricing, mirroring BookingController::store on the server so the quote an agency sees
// is the amount its wallet is charged (KWD has 3 decimal places; the server rounds each step to 3).

// Exponent-string rounding avoids binary drift (1.0005 * 1000 = 1000.4999...) and matches PHP's round(x, 3).
export const roundKwd = (value) => {
  const n = Number(value) || 0
  // Numbers already printed in exponent form (1e-7, 1e21) can't take the string shift.
  if (String(n).includes('e')) return Math.round(n * 1000) / 1000
  return Number(Math.round(Number(`${n}e3`)) + 'e-3')
}

// Total for the whole party, then the agency commission on that total, then the net the agency pays.
export const quoteB2B = (unitPrice, guests, commissionRate) => {
  const total = roundKwd((Number(unitPrice) || 0) * (Number(guests) || 1))
  const profit = roundKwd(total * ((Number(commissionRate) || 0) / 100))
  return { total, profit, net: roundKwd(total - profit) }
}

// Per-person net price shown on catalog cards.
export const netUnitPrice = (unitPrice, commissionRate) => quoteB2B(unitPrice, 1, commissionRate).net

// "246.5" -> "246.500": always show fils so the quote matches the invoice exactly.
export const formatKwd = (value) => roundKwd(value).toFixed(3)
