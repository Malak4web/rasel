// Verification test script
import { ROLES, initialUsers } from '../src/stores/authStore.js'

console.log('Testing ROLES definition...')
const requiredRoles = ['super_admin', 'operations_manager', 'booking_agent', 'content_editor', 'seo_specialist', 'customer']
for (const r of requiredRoles) {
  if (!ROLES[r]) {
    console.error(`Missing role: ${r}`)
    process.exit(1)
  }
}
console.log('All 6 roles exist!')

// Test storage quote bug
const rawStored = JSON.stringify('usr-2')
const flawedRead = rawStored // without JSON.parse
console.log('Flawed read value:', flawedRead)
const matchedFlawed = initialUsers.find(u => u.id === flawedRead)
console.log('Matched with flawed read:', matchedFlawed ? matchedFlawed.id : 'FAILED (fallback to super_admin)')

const fixedRead = JSON.parse(rawStored)
console.log('Fixed read value:', fixedRead)
const matchedFixed = initialUsers.find(u => u.id === fixedRead)
console.log('Matched with fixed read:', matchedFixed ? matchedFixed.id : 'FAILED')
