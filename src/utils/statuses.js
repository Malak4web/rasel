// Status codes match the API (backend/app/Enums/BookingStatus.php and AgentStatus.php).
// Code is what we store and compare; the label is only for display.

export const BOOKING_STATUS = {
  pending: { ar: 'قيد المراجعة', en: 'Pending review' },
  confirmed: { ar: 'مؤكد', en: 'Confirmed' },
  completed: { ar: 'مكتمل', en: 'Completed' },
  cancelled: { ar: 'ملغي', en: 'Cancelled' }
}

export const AGENT_STATUS = {
  approved: { ar: 'معتمد', en: 'Approved' },
  pending: { ar: 'قيد المراجعة', en: 'Pending review' },
  suspended: { ar: 'موقوف', en: 'Suspended' },
  rejected: { ar: 'مرفوض', en: 'Rejected' }
}

const label = (table, code, lang) => table[code]?.[lang] ?? table[code]?.ar ?? code ?? ''

export const bookingStatusLabel = (code, lang = 'ar') => label(BOOKING_STATUS, code, lang)
export const agentStatusLabel = (code, lang = 'ar') => label(AGENT_STATUS, code, lang)

// Data cached by older builds (or typed by staff) may still carry the Arabic label; map it to its code.
const fromLabel = (table, value) => Object.keys(table).find(code => table[code].ar === value) ?? value
export const toBookingStatus = (value) => (value in BOOKING_STATUS ? value : fromLabel(BOOKING_STATUS, value))
export const toAgentStatus = (value) => (value in AGENT_STATUS ? value : fromLabel(AGENT_STATUS, value))
