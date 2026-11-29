import { describe, it, expect } from 'vitest'
import { getDestinationMinPrice, filterAndSortDestinations, sortDestinationPackages } from '../../src/utils/destinationFilters'

const destinations = [
  { id: 1, name: { ar: 'إسطنبول', en: 'Istanbul' } },
  { id: 2, name: { ar: 'شرم الشيخ', en: 'Sharm' } },
  { id: 3, name: { ar: 'دبي', en: 'Dubai' } },
  { id: 4, name: { ar: 'وجهة بدون باقات', en: 'Empty' } }
]

const packages = [
  { id: 10, destinationId: 1, priceKWD: 320 },
  { id: 11, destinationId: 1, priceKWD: 250 },
  { id: 12, destinationId: 2, priceKWD: 145 },
  { id: 13, destinationId: 3, priceKWD: 410 }
]

describe('destinationFilters helpers', () => {
  it('computes minimum package price per destination', () => {
    expect(getDestinationMinPrice(1, packages)).toBe(250)
    expect(getDestinationMinPrice(2, packages)).toBe(145)
    expect(getDestinationMinPrice(4, packages)).toBe(Infinity)
  })

  it('sorts destinations low-to-high by default with empty destinations last', () => {
    const sorted = filterAndSortDestinations(destinations, packages, { sort: 'price-asc' })
    expect(sorted.map(d => d.id)).toEqual([2, 1, 3, 4])
    expect(sorted[0].minPriceKWD).toBe(145)
    expect(sorted[1].minPriceKWD).toBe(250)
  })

  it('sorts destinations high-to-low with empty destinations last', () => {
    const sorted = filterAndSortDestinations(destinations, packages, { sort: 'price-desc' })
    expect(sorted.map(d => d.id)).toEqual([3, 1, 2, 4])
  })

  it('filters out destinations above maxPrice', () => {
    const filtered = filterAndSortDestinations(destinations, packages, { sort: 'price-asc', maxPrice: 260 })
    expect(filtered.map(d => d.id)).toEqual([2, 1])
  })

  it('sorts packages inside a destination low-to-high and high-to-low', () => {
    const istanbulPkgs = packages.filter(p => p.destinationId === 1)
    expect(sortDestinationPackages(istanbulPkgs, 'price-asc').map(p => p.priceKWD)).toEqual([250, 320])
    expect(sortDestinationPackages(istanbulPkgs, 'price-desc').map(p => p.priceKWD)).toEqual([320, 250])
  })
})
