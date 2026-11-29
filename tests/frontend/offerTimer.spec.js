import { describe, it, expect } from 'vitest'
import { resolveOfferDeadline, getTimeRemaining, isOfferExpired } from '../../src/utils/offerTimer'

describe('offerTimer helpers', () => {
  it('resolves validUntilAt ISO timestamp first', () => {
    const deadline = resolveOfferDeadline({
      validUntil: '2026-12-01',
      validUntilAt: '2026-12-05T14:30:00Z'
    })
    expect(deadline?.toISOString()).toBe('2026-12-05T14:30:00.000Z')
  })

  it('resolves date-only validUntil as end of day (23:59:59)', () => {
    const deadline = resolveOfferDeadline({ validUntil: '2026-12-01' })
    expect(deadline.getFullYear()).toBe(2026)
    expect(deadline.getMonth()).toBe(11)
    expect(deadline.getDate()).toBe(1)
    expect(deadline.getHours()).toBe(23)
    expect(deadline.getMinutes()).toBe(59)
    expect(deadline.getSeconds()).toBe(59)
  })

  it('returns no deadline when offer has no validUntil fields', () => {
    const res = getTimeRemaining(resolveOfferDeadline({}))
    expect(res.hasDeadline).toBe(false)
    expect(res.expired).toBe(false)
  })

  it('calculates days, hours, minutes, seconds and marks urgent under 24h', () => {
    const now = new Date('2026-11-29T12:00:00Z')
    const urgentDeadline = new Date('2026-11-30T01:30:45Z')
    const res = getTimeRemaining(urgentDeadline, now)
    expect(res.hasDeadline).toBe(true)
    expect(res.expired).toBe(false)
    expect(res.days).toBe(0)
    expect(res.hours).toBe(13)
    expect(res.minutes).toBe(30)
    expect(res.seconds).toBe(45)
    expect(res.isUrgent).toBe(true)

    const multiDay = new Date('2026-12-02T14:00:00Z')
    const res2 = getTimeRemaining(multiDay, now)
    expect(res2.days).toBe(3)
    expect(res2.hours).toBe(2)
    expect(res2.isUrgent).toBe(false)
  })

  it('detects expired offers accurately', () => {
    const now = new Date('2026-11-29T12:00:00Z')
    expect(isOfferExpired({ validUntilAt: '2026-11-29T11:59:59Z' }, now)).toBe(true)
    expect(isOfferExpired({ validUntilAt: '2026-11-29T12:00:01Z' }, now)).toBe(false)
  })
})
