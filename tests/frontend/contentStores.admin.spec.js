import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { offersApi, blogApi, faqApi } = vi.hoisted(() => {
  const api = () => ({ getAll: vi.fn(), getAdminAll: vi.fn() })
  return { offersApi: api(), blogApi: api(), faqApi: api() }
})
vi.mock('../../src/services/api.js', () => ({ offersApi, blogApi, faqApi }))

import { useOffersStore } from '../../src/stores/offersStore'
import { useBlogStore } from '../../src/stores/blogStore'
import { useFaqStore } from '../../src/stores/faqStore'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  for (const api of [offersApi, blogApi, faqApi]) {
    api.getAll.mockReset().mockResolvedValue({ data: { data: [] } })
    api.getAdminAll.mockReset().mockResolvedValue({ data: { data: [] } })
  }
})

describe('BE-16: the admin lists hidden content from the staff endpoints', () => {
  it.each([
    ['offers', () => useOffersStore().fetchOffers({ admin: true }), offersApi],
    ['blog', () => useBlogStore().fetchPosts({ admin: true }), blogApi],
    ['faq', () => useFaqStore().fetchFaqs({ admin: true }), faqApi],
  ])('%s: admin fetch uses getAdminAll', async (_, fetch, api) => {
    await fetch()
    expect(api.getAdminAll).toHaveBeenCalledTimes(1)
    expect(api.getAll).not.toHaveBeenCalled()
  })

  it.each([
    ['offers', () => useOffersStore().fetchOffers(), offersApi],
    ['blog', () => useBlogStore().fetchPosts(), blogApi],
    ['faq', () => useFaqStore().fetchFaqs(), faqApi],
  ])('%s: the public site keeps using the public endpoint', async (_, fetch, api) => {
    await fetch()
    expect(api.getAll).toHaveBeenCalledTimes(1)
    expect(api.getAdminAll).not.toHaveBeenCalled()
  })
})
