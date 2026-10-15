import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'

const { packagesApi, blogApi } = vi.hoisted(() => ({
  packagesApi: { getAll: vi.fn(), getBySlug: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
  blogApi: { getAll: vi.fn(), getBySlug: vi.fn() },
}))
vi.mock('../../src/services/api.js', () => ({ packagesApi, blogApi }))

import { usePackagesStore } from '../../src/stores/packagesStore'
import { useBlogStore } from '../../src/stores/blogStore'
import routerInstance from '../../src/router/index.js'

const notFound = () => Promise.reject({ response: { status: 404, data: { message: 'Package not found.' } } })

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  for (const fn of [...Object.values(packagesApi), ...Object.values(blogApi)]) fn.mockReset()
})

describe('FE-01 / FE-06: catalog comes from the API, never from bundled sample data', () => {
  it('starts empty (no travelData, no localStorage copy)', () => {
    localStorage.setItem('raseel_packages', JSON.stringify([{ id: 'stale', slug: 'stale' }]))
    expect(usePackagesStore().packages).toEqual([])
  })

  it('an empty table shows empty — not sample bookings or packages', async () => {
    packagesApi.getAll.mockResolvedValue({ data: { data: [] } })
    const store = usePackagesStore()
    await store.fetchPackages()
    expect(store.packages).toEqual([])
    expect(store.loaded).toBe(true)
  })

  it('shows what the admin added', async () => {
    packagesApi.getAll.mockResolvedValue({ data: { data: [{ id: 9, slug: 'new-trip', title: { ar: 'رحلة جديدة' } }] } })
    const store = usePackagesStore()
    await store.fetchPackages()
    expect(store.packages.map(p => p.slug)).toEqual(['new-trip'])
  })

  it('a failed load reports an error instead of keeping stale data', async () => {
    packagesApi.getAll.mockRejectedValue({ response: { status: 500, data: { message: 'Server Error' } } })
    const store = usePackagesStore()
    const res = await store.fetchPackages()
    expect(res.success).toBe(false)
    expect(store.error).toBe('Server Error')
  })
})

describe('FE-02: mutations report the server answer', () => {
  it('a rejected delete keeps the item and returns the message', async () => {
    packagesApi.getAll.mockResolvedValue({ data: { data: [{ id: 1, slug: 'a' }] } })
    packagesApi.delete.mockRejectedValue({ response: { status: 403, data: { message: 'Forbidden.' } } })
    const store = usePackagesStore()
    await store.fetchPackages()
    expect(await store.deletePackage(1)).toMatchObject({ success: false, message: 'Forbidden.' })
    expect(store.packages).toHaveLength(1)
  })

  it('a rejected create adds nothing locally', async () => {
    packagesApi.create.mockRejectedValue({ response: { status: 422, data: { message: 'The cover image field is required.' } } })
    const store = usePackagesStore()
    expect((await store.createPackage({ title: { ar: 'x' } })).success).toBe(false)
    expect(store.packages).toHaveLength(0)
  })

  it('an accepted update stores the server version', async () => {
    packagesApi.getAll.mockResolvedValue({ data: { data: [{ id: 1, slug: 'a', priceKWD: 100 }] } })
    packagesApi.update.mockResolvedValue({ data: { data: { id: 1, slug: 'a', priceKWD: 120 } } })
    const store = usePackagesStore()
    await store.fetchPackages()
    await store.updatePackage(1, { priceKWD: 999 })
    expect(store.packages[0].priceKWD).toBe(120)
  })
})

describe('FE-14: detail lookups by slug', () => {
  it('a wrong slug resolves to null, not the first package', async () => {
    packagesApi.getAll.mockResolvedValue({ data: { data: [{ id: 1, slug: 'first' }] } })
    packagesApi.getBySlug.mockImplementation(notFound)
    const store = usePackagesStore()
    await store.fetchPackages()
    expect(await store.fetchPackageBySlug('does-not-exist')).toBeNull()
    expect(store.getPackageBySlug('does-not-exist')).toBeUndefined()
  })

  it('a direct link loads the package from the API when the list is not loaded', async () => {
    packagesApi.getBySlug.mockResolvedValue({ data: { data: { id: 5, slug: 'deep-link' } } })
    const store = usePackagesStore()
    expect((await store.fetchPackageBySlug('deep-link')).id).toBe(5)
  })

  it('a wrong blog slug resolves to null', async () => {
    blogApi.getBySlug.mockImplementation(notFound)
    expect(await useBlogStore().fetchPostBySlug('nope')).toBeNull()
  })
})

describe('FE-13: unknown URLs render the 404 page', () => {
  it('routes anything unknown to NotFound', async () => {
    await routerInstance.push('/this/does/not/exist')
    expect(routerInstance.currentRoute.value.name).toBe('NotFound')
  })

  it('the 404 page says so and links home', async () => {
    const NotFoundView = (await import('../../src/views/NotFoundView.vue')).default
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:p(.*)*', component: NotFoundView }] })
    await router.push('/x')
    const wrapper = mount(NotFoundView, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('404')
    expect(wrapper.text()).toContain('الصفحة غير موجودة')
    expect(wrapper.find('a[href="/"]').exists()).toBe(true)
  })
})
