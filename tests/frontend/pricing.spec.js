import { describe, it, expect } from 'vitest'
import phpCases from './fixtures/b2b-pricing-php.json'
import { roundKwd, quoteB2B, netUnitPrice, formatKwd } from '../../src/utils/pricing'

// Generated with PHP using the server's exact formula (BookingController::store):
//   total = round(unit * guests, 3); profit = round(total * rate / 100, 3); net = round(total - profit, 3)

describe('FIN-09: frontend quote equals the server charge', () => {
  it('reproduces the reported mismatch case (frontend showed 246, server charged 246.5)', () => {
    expect(quoteB2B(145, 2, 15)).toEqual({ total: 290, profit: 43.5, net: 246.5 })
    expect(formatKwd(quoteB2B(145, 2, 15).net)).toBe('246.500')
  })

  it(`matches PHP for all ${phpCases.length} generated cases`, () => {
    const mismatches = phpCases.filter(c => {
      const q = quoteB2B(c.unit, c.guests, c.rate)
      return q.total !== c.expected.total || q.profit !== c.expected.profit || q.net !== c.expected.net
    })
    expect(mismatches).toEqual([])
  })

  it('rounds half-way fils like PHP round(x, 3)', () => {
    expect(roundKwd(1.0005)).toBe(1.001)
    expect(roundKwd(2.6745)).toBe(2.675)
    expect(roundKwd(0.0004)).toBe(0)
  })

  it('handles exponent-form numbers without NaN', () => {
    expect(roundKwd(1e-7)).toBe(0)
    expect(Number.isNaN(roundKwd(1e21))).toBe(false)
  })

  it('per-person net on catalog cards uses the same rounding', () => {
    expect(netUnitPrice(145, 15)).toBe(123.25)
    expect(formatKwd(netUnitPrice(145, 15))).toBe('123.250')
  })

  it('no hidden 15% default commission when the agency rate is unknown', () => {
    expect(quoteB2B(100, 1, undefined)).toEqual({ total: 100, profit: 0, net: 100 })
  })
})
