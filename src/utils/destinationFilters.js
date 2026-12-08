// Destination filtering and price sorting helpers (default: low to high).

export const DESTINATION_SORT_OPTIONS = [
  { value: 'price-asc', label: { ar: 'السعر: من الأقل للأعلى', en: 'Price: Low to High' } },
  { value: 'price-desc', label: { ar: 'السعر: من الأعلى للأقل', en: 'Price: High to Low' } },
  { value: 'default', label: { ar: 'الترتيب الافتراضي', en: 'Default Order' } }
]

export const getDestinationMinPrice = (destId, packages = [], maxPrice = null) => {
  const matching = packages.filter((p) => {
    if (String(p.destinationId) !== String(destId)) return false
    const price = Number(p.priceKWD)
    if (Number.isNaN(price)) return false
    if (maxPrice !== null && maxPrice !== undefined && price > Number(maxPrice)) return false
    return true
  })
  if (!matching.length) return Infinity
  return Math.min(...matching.map((p) => Number(p.priceKWD)))
}

export const sortDestinationPackages = (packages = [], sort = 'price-asc') => {
  const list = [...packages]
  if (sort === 'price-asc') {
    return list.sort((a, b) => Number(a.priceKWD || 0) - Number(b.priceKWD || 0))
  }
  if (sort === 'price-desc') {
    return list.sort((a, b) => Number(b.priceKWD || 0) - Number(a.priceKWD || 0))
  }
  return list
}

export const filterAndSortDestinations = (destinations = [], packages = [], { sort = 'price-asc', maxPrice = null } = {}) => {
  const hasMaxPrice = maxPrice !== null && maxPrice !== undefined && Number.isFinite(Number(maxPrice))

  const enriched = destinations
    .map((dest, index) => {
      const minPriceKWD = getDestinationMinPrice(dest.id, packages, hasMaxPrice ? Number(maxPrice) : null)
      return {
        ...dest,
        _origIndex: index,
        minPriceKWD
      }
    })
    .filter((dest) => {
      if (!hasMaxPrice) return true
      return Number.isFinite(dest.minPriceKWD)
    })

  if (sort === 'price-asc') {
    enriched.sort((a, b) => {
      if (a.minPriceKWD === b.minPriceKWD) return a._origIndex - b._origIndex
      if (!Number.isFinite(a.minPriceKWD)) return 1
      if (!Number.isFinite(b.minPriceKWD)) return -1
      return a.minPriceKWD - b.minPriceKWD
    })
  } else if (sort === 'price-desc') {
    enriched.sort((a, b) => {
      if (a.minPriceKWD === b.minPriceKWD) return a._origIndex - b._origIndex
      if (!Number.isFinite(a.minPriceKWD)) return 1
      if (!Number.isFinite(b.minPriceKWD)) return -1
      return b.minPriceKWD - a.minPriceKWD
    })
  }

  return enriched.map(({ _origIndex, ...rest }) => rest)
}
