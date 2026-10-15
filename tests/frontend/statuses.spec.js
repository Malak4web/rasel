import { describe, it, expect } from 'vitest'
import { bookingStatusLabel, agentStatusLabel, toBookingStatus, toAgentStatus, BOOKING_STATUS } from '../../src/utils/statuses'

describe('BE-10/BE-11: status codes with one label table', () => {
  it('labels booking codes in both languages', () => {
    expect(bookingStatusLabel('confirmed')).toBe('مؤكد')
    expect(bookingStatusLabel('completed', 'en')).toBe('Completed')
  })

  it('has the completed status', () => {
    expect(Object.keys(BOOKING_STATUS)).toEqual(['pending', 'confirmed', 'completed', 'cancelled'])
  })

  it('labels agent codes', () => {
    expect(agentStatusLabel('approved')).toBe('معتمد')
    expect(agentStatusLabel('suspended', 'en')).toBe('Suspended')
  })

  it('maps cached legacy Arabic values to codes', () => {
    expect(toBookingStatus('مؤكد')).toBe('confirmed')
    expect(toBookingStatus('confirmed')).toBe('confirmed')
    expect(toAgentStatus('معتمد')).toBe('approved')
    expect(toAgentStatus('قيد المراجعة')).toBe('pending')
  })

  it('shows unknown values as-is rather than crashing', () => {
    expect(bookingStatusLabel('mystery')).toBe('mystery')
    expect(bookingStatusLabel(undefined)).toBe('')
  })
})
