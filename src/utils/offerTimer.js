// Live countdown helpers for limited-time offers.

export const resolveOfferDeadline = (offer) => {
  if (!offer) return null

  const exact = offer.validUntilAt || offer.valid_until_at
  if (exact) {
    const dt = new Date(exact)
    if (!Number.isNaN(dt.getTime())) return dt
  }

  const dateOnly = offer.validUntil || offer.valid_until
  if (typeof dateOnly === 'string' && dateOnly.trim()) {
    const trimmed = dateOnly.trim()
    // YYYY-MM-DD -> end of that calendar day in local time
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const [y, m, d] = trimmed.split('-').map(Number)
      return new Date(y, m - 1, d, 23, 59, 59, 999)
    }
    const dt = new Date(trimmed)
    if (!Number.isNaN(dt.getTime())) return dt
  }

  return null
}

export const getTimeRemaining = (deadline, now = new Date()) => {
  if (!deadline) {
    return {
      hasDeadline: false,
      expired: false,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isUrgent: false
    }
  }

  const totalMs = deadline.getTime() - now.getTime()
  if (totalMs <= 0) {
    return {
      hasDeadline: true,
      expired: true,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isUrgent: false
    }
  }

  const totalSeconds = Math.floor(totalMs / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return {
    hasDeadline: true,
    expired: false,
    totalMs,
    days,
    hours,
    minutes,
    seconds,
    isUrgent: totalMs <= 24 * 60 * 60 * 1000
  }
}

export const isOfferExpired = (offer, now = new Date()) => {
  const deadline = resolveOfferDeadline(offer)
  if (!deadline) return false
  return getTimeRemaining(deadline, now).expired
}
