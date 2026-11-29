import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { bookingsApi, contactApi, seoApi } = vi.hoisted(() => ({
  bookingsApi: { create: vi.fn(), getAll: vi.fn(), updateStatus: vi.fn(), delete: vi.fn(), customerBookings: vi.fn() },
  contactApi: { send: vi.fn(), getAll: vi.fn(), markHandled: vi.fn() },
  seoApi: { getPages: vi.fn(), updatePage: vi.fn(), updateGlobal: vi.fn() },
}))
vi.mock('../../src/services/api.js', () => ({ bookingsApi, contactApi, seoApi }))

import { useBookingStore } from '../../src/stores/bookingStore'
import { useSeoStore } from '../../src/stores/seoStore'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  for (const fn of [...Object.values(bookingsApi), ...Object.values(contactApi), ...Object.values(seoApi)]) fn.mockReset()
})

describe('FE-03: the reference number comes from the server response', () => {
  it('returns the booking code once the request resolved', async () => {
    bookingsApi.create.mockResolvedValue({ data: { data: { id: 3, booking_code: 'INQ-7K3P9QXZ', status: 'pending' } } })
    const res = await useBookingStore().submitInquiry({ customerName: 'A', phone: '1', packageId: 'sharm', travelersCount: 2 })
    expect(res).toMatchObject({ success: true, reference: 'INQ-7K3P9QXZ' })
    expect(res.reference).not.toBeUndefined()
  })
})

describe('FE-04: a failed inquiry is never kept only in the browser', () => {
  it('reports the failure and stores nothing locally', async () => {
    bookingsApi.create.mockRejectedValue(Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' }))
    const store = useBookingStore()
    const res = await store.submitInquiry({ customerName: 'A', phone: '1' })
    expect(res.success).toBe(false)
    expect(store.recentInquiries).toEqual([])
    expect(localStorage.getItem('raseel_bookings')).toBeNull()
  })
})

describe('FE-05: inquiries reference the chosen package, contact messages are not bookings', () => {
  it('sends the package slug and no hardcoded price or package #1', async () => {
    bookingsApi.create.mockResolvedValue({ data: { data: { id: 1, booking_code: 'INQ-X' } } })
    await useBookingStore().submitInquiry({ customerName: 'A', phone: '1', packageId: 'istanbul-bosphorus-charm', travelersCount: 3 })
    const payload = bookingsApi.create.mock.calls[0][0]
    expect(payload.package_id).toBe('istanbul-bosphorus-charm')
    expect(payload).not.toHaveProperty('total_price_kwd')
  })

  it('a custom trip sends no package at all', async () => {
    bookingsApi.create.mockResolvedValue({ data: { data: { id: 1, booking_code: 'INQ-X' } } })
    await useBookingStore().submitInquiry({ customerName: 'A', phone: '1', packageId: '', destination: 'Japan' })
    expect(bookingsApi.create.mock.calls[0][0].package_id).toBeUndefined()
  })

  it('"contact us" goes to /contact-messages, not /bookings', async () => {
    contactApi.send.mockResolvedValue({ data: { data: { reference: 'MSG-ABCDEFGH' } } })
    const res = await useBookingStore().sendContactMessage({ name: 'A', phone: '1', message: 'Hi' })
    expect(contactApi.send).toHaveBeenCalledTimes(1)
    expect(bookingsApi.create).not.toHaveBeenCalled()
    expect(res.reference).toBe('MSG-ABCDEFGH')
  })
})

describe('FE-06: no sample inquiries when the table is empty', () => {
  it('shows an empty list (no INQ-1082 demo rows)', async () => {
    bookingsApi.getAll.mockResolvedValue({ data: { data: [] } })
    const store = useBookingStore()
    expect(store.recentInquiries).toEqual([])
    await store.fetchInquiries()
    expect(bookingsApi.getAll).toHaveBeenCalledWith({ is_b2b: 0 })
    expect(store.recentInquiries).toEqual([])
  })

  it('clears inquiries and contact messages on raseel_session_cleared', async () => {
    bookingsApi.getAll.mockResolvedValue({ data: { data: [{ id: 1, booking_code: 'INQ-1', status: 'pending' }] } })
    const store = useBookingStore()
    await store.fetchInquiries()
    expect(store.recentInquiries).toHaveLength(1)
    window.dispatchEvent(new CustomEvent('raseel_session_cleared'))
    expect(store.recentInquiries).toEqual([])
  })
})

describe('FE-02: booking status changes only after the server accepts them', () => {
  it('keeps the old status when the server refuses', async () => {
    bookingsApi.getAll.mockResolvedValue({ data: { data: [{ id: 1, booking_code: 'INQ-1', status: 'pending' }] } })
    bookingsApi.updateStatus.mockRejectedValue({ response: { status: 422, data: { message: 'The selected status is invalid.' } } })
    const store = useBookingStore()
    await store.fetchInquiries()
    const res = await store.updateInquiryStatus('INQ-1', 'completed')
    expect(res).toMatchObject({ success: false, message: 'The selected status is invalid.' })
    expect(store.recentInquiries[0].status).toBe('pending')
  })
})

describe('FE-11 / FE-02: SEO settings are saved for real', () => {
  it('robots.txt is an editable value that is sent to the server', async () => {
    seoApi.updateGlobal.mockResolvedValue({ data: { data: { page_identifier: 'global', meta_title: 'T', extra_schema_json: { robotsTxt: 'User-agent: *\nDisallow: /x' } } } })
    const seo = useSeoStore()
    seo.robotsTxt = 'User-agent: *\nDisallow: /x'
    expect(seo.robotsTxt).toBe('User-agent: *\nDisallow: /x')
    const res = await seo.saveRobotsTxt(seo.robotsTxt)
    expect(res.success).toBe(true)
    expect(seoApi.updateGlobal.mock.calls[0][0].extra_schema_json.robotsTxt).toBe('User-agent: *\nDisallow: /x')
  })

  it('a refused page SEO save keeps the previous values and reports it', async () => {
    seoApi.updatePage.mockRejectedValue({ response: { status: 422, data: { message: 'The meta title field is required.' } } })
    const seo = useSeoStore()
    const before = seo.pagesSeo.find(p => p.id === 'home').title
    const res = await seo.updatePageSeo('home', { title: '' })
    expect(res.success).toBe(false)
    expect(seo.pagesSeo.find(p => p.id === 'home').title).toBe(before)
  })

  it('global settings without their own column round-trip through extra_schema_json', async () => {
    seoApi.updateGlobal.mockImplementation((payload) => Promise.resolve({ data: { data: { page_identifier: 'global', ...payload } } }))
    const seo = useSeoStore()
    await seo.updateGlobalSeo({ googleAnalyticsId: 'G-NEW123', defaultTitle: 'New title' })
    expect(seoApi.updateGlobal.mock.calls[0][0]).toMatchObject({ meta_title: 'New title', extra_schema_json: { googleAnalyticsId: 'G-NEW123' } })
    expect(seo.globalSeo.googleAnalyticsId).toBe('G-NEW123')
  })
})
