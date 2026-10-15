// Storage Persistence & Instant Cross-Tab Sync Helper for Raseel Travels
export const getStored = (key, fallback) => {
  if (typeof window === 'undefined' || !window.localStorage) return fallback
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : fallback
  } catch (e) {
    console.warn(`[Raseel Sync] Error reading ${key} from localStorage:`, e)
    return fallback
  }
}

export const setStored = (key, value) => {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    localStorage.setItem(key, JSON.stringify(value))
    // Dispatch custom event for immediate same-window / same-tab reactivity
    window.dispatchEvent(new CustomEvent('raseel_sync', { detail: { key, value } }))
  } catch (e) {
    console.warn(`[Raseel Sync] Error writing ${key} to localStorage:`, e)
  }
}

export const onSync = (key, callback) => {
  if (typeof window === 'undefined') return () => {}

  // 1. Cross-tab synchronization (when another tab updates localStorage)
  const handleStorage = (e) => {
    if (e.key === key && e.newValue) {
      try {
        callback(JSON.parse(e.newValue))
      } catch (err) {
        console.warn(`[Raseel Sync] Cross-tab parse error for ${key}:`, err)
      }
    }
  }

  // 2. Intra-window synchronization (when components in the same tab update)
  const handleCustom = (e) => {
    if (e.detail && e.detail.key === key) {
      callback(e.detail.value)
    }
  }

  window.addEventListener('storage', handleStorage)
  window.addEventListener('raseel_sync', handleCustom)

  return () => {
    window.removeEventListener('storage', handleStorage)
    window.removeEventListener('raseel_sync', handleCustom)
  }
}
