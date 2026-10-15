// Package search filters shared by the home search box and the packages page.
// Filters travel in the URL query (?destination=2&duration=5&maxPrice=600&sort=price-asc).

export const MAX_PRICE = 1500

export const DURATION_OPTIONS = [
  { value: 'all', label: { ar: 'الكل (أي مدة)', en: 'All Durations' } },
  { value: '4', label: { ar: '4 أيام (عطلات سريعة)', en: '4 Days' } },
  { value: '5', label: { ar: '5 أيام (متوسطة)', en: '5 Days' } },
  { value: '6', label: { ar: '6 - 7 أيام (أسبوع كامل)', en: '6 - 7 Days' } }
]

const SORTS = ['featured', 'price-asc', 'price-desc', 'rating']

export const defaultFilters = () => ({ destination: 'all', duration: 'all', maxPrice: MAX_PRICE, sort: 'featured' })

/** Reads filters from a route query, ignoring anything malformed. */
export function filtersFromQuery(query = {}) {
  const f = defaultFilters()
  const dest = Number(query.destination)
  if (Number.isInteger(dest) && dest > 0) f.destination = dest
  if (DURATION_OPTIONS.some(o => o.value === query.duration)) f.duration = query.duration
  const price = Number(query.maxPrice)
  if (Number.isFinite(price) && price > 0) f.maxPrice = Math.min(price, MAX_PRICE)
  if (SORTS.includes(query.sort)) f.sort = query.sort
  return f
}

/** Builds a route query holding only the filters that differ from the defaults. */
export function filtersToQuery(filters) {
  const d = defaultFilters()
  const q = {}
  for (const key of Object.keys(d)) {
    if (filters[key] !== undefined && filters[key] !== d[key]) q[key] = String(filters[key])
  }
  return q
}

export function filterPackages(packages, filters) {
  const list = packages.filter(pkg => {
    if (filters.destination !== 'all' && Number(pkg.destinationId) !== Number(filters.destination)) return false
    if (filters.duration === '4' && pkg.durationDays !== 4) return false
    if (filters.duration === '5' && pkg.durationDays !== 5) return false
    if (filters.duration === '6' && pkg.durationDays < 6) return false
    if (pkg.priceKWD > filters.maxPrice) return false
    return true
  })

  if (filters.sort === 'price-asc') list.sort((a, b) => a.priceKWD - b.priceKWD)
  else if (filters.sort === 'price-desc') list.sort((a, b) => b.priceKWD - a.priceKWD)
  else if (filters.sort === 'rating') list.sort((a, b) => b.rating - a.rating)

  return list
}
