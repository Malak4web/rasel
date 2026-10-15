import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import { filtersFromQuery, filtersToQuery, filterPackages, defaultFilters } from '../../src/utils/packageFilters'

// UI-07: the home search box leads to filtered results on /packages.
const { packagesApi, destinationsApi, reviewsApi } = vi.hoisted(() => {
  const list = (data) => ({ getAll: vi.fn().mockResolvedValue({ data: { data } }) })
  return {
    packagesApi: list([
      { id: 1, slug: 'cairo', title: { ar: 'القاهرة', en: 'Cairo' }, destinationId: 1, durationDays: 4, priceKWD: 300, rating: 4.5, featured: true },
      { id: 2, slug: 'istanbul', title: { ar: 'إسطنبول', en: 'Istanbul' }, destinationId: 2, durationDays: 5, priceKWD: 450, rating: 4.9, featured: true },
      { id: 3, slug: 'bursa', title: { ar: 'بورصة', en: 'Bursa' }, destinationId: 2, durationDays: 7, priceKWD: 900, rating: 4.7, featured: false }
    ]),
    destinationsApi: list([{ id: 1, name: { ar: 'مصر', en: 'Egypt' } }, { id: 2, name: { ar: 'تركيا', en: 'Turkey' } }]),
    reviewsApi: list([])
  }
})
vi.mock('../../src/services/api.js', async (orig) => ({ ...(await orig()), packagesApi, destinationsApi, reviewsApi }))

const pkgs = [
  { id: 1, destinationId: 1, durationDays: 4, priceKWD: 300, rating: 4.5 },
  { id: 2, destinationId: 2, durationDays: 5, priceKWD: 450, rating: 4.9 },
  { id: 3, destinationId: 2, durationDays: 7, priceKWD: 900, rating: 4.7 }
]

describe('packageFilters (unit)', () => {
  it('round-trips filters through the URL query and drops defaults', () => {
    const f = { ...defaultFilters(), destination: 2, duration: '5' }
    expect(filtersToQuery(f)).toEqual({ destination: '2', duration: '5' })
    expect(filtersFromQuery(filtersToQuery(f))).toEqual(f)
    expect(filtersToQuery(defaultFilters())).toEqual({})
  })

  it('ignores malformed query values', () => {
    expect(filtersFromQuery({ destination: 'x', duration: '99', maxPrice: '-5', sort: 'drop table' })).toEqual(defaultFilters())
    expect(filtersFromQuery({ maxPrice: '99999' }).maxPrice).toBe(1500)
  })

  it('filters by destination, duration and price, and sorts', () => {
    expect(filterPackages(pkgs, { ...defaultFilters(), destination: 2 }).map(p => p.id)).toEqual([2, 3])
    expect(filterPackages(pkgs, { ...defaultFilters(), duration: '6' }).map(p => p.id)).toEqual([3])
    expect(filterPackages(pkgs, { ...defaultFilters(), maxPrice: 450 }).map(p => p.id)).toEqual([1, 2])
    expect(filterPackages(pkgs, { ...defaultFilters(), sort: 'price-desc' }).map(p => p.id)).toEqual([3, 2, 1])
    expect(pkgs.map(p => p.id)).toEqual([1, 2, 3]) // input untouched
  })
})

async function mountView(component, path) {
  const Stub = { template: '<div/>' }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: Stub }, { path: '/packages', component: Stub }, { path: '/:p(.*)*', component: Stub }]
  })
  router.push(path)
  await router.isReady()
  const wrapper = mount(component, { global: { plugins: [router], stubs: { 'router-link': { props: ['to'], template: '<a :data-to="JSON.stringify(to)" v-bind="$attrs"><slot/></a>' } } } })
  await flushPromises()
  return { wrapper, router }
}

describe('home search → packages (component)', { timeout: 30000 }, () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('the home search button carries the chosen filters', async () => {
    const HomeView = (await import('../../src/views/HomeView.vue')).default
    const { wrapper } = await mountView(HomeView, '/')
    await wrapper.find('[data-testid="home-destination"]').setValue('2')
    await wrapper.find('[data-testid="home-duration"]').setValue('5')
    const to = JSON.parse(wrapper.find('[data-testid="home-search"]').attributes('data-to'))
    expect(to).toEqual({ path: '/packages', query: { destination: '2', duration: '5' } })
  })

  it('the packages page applies the filters from the URL', async () => {
    const PackagesView = (await import('../../src/views/PackagesView.vue')).default
    const { wrapper } = await mountView(PackagesView, '/packages?destination=2&duration=5')
    expect(wrapper.find('[data-testid="filter-duration"]').element.value).toBe('5')
    const text = wrapper.text()
    expect(text).toContain('إسطنبول')
    expect(text).not.toContain('القاهرة')
    expect(text).not.toContain('بورصة')
  })

  it('changing a filter on the packages page updates the URL', async () => {
    const PackagesView = (await import('../../src/views/PackagesView.vue')).default
    const { wrapper, router } = await mountView(PackagesView, '/packages')
    await wrapper.find('[data-testid="filter-sort"]').setValue('price-asc')
    await flushPromises()
    expect(router.currentRoute.value.query).toEqual({ sort: 'price-asc' })
  })
})
