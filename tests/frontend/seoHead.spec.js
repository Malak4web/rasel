import { describe, it, expect, vi, beforeEach } from 'vitest'

const { seoApi } = vi.hoisted(() => ({ seoApi: { getByRoute: vi.fn() } }))
vi.mock('../../src/services/api.js', () => ({ seoApi }))

import { applyPageSeo, pageIdentifierFor, clearSeoCache } from '../../src/utils/seoHead'

const meta = (sel) => document.head.querySelector(sel)?.getAttribute('content')

beforeEach(() => {
  clearSeoCache()
  seoApi.getByRoute.mockReset()
  document.head.innerHTML = ''
  document.title = 'static route title'
})

describe('FE-10: SEO settings are applied to the page', () => {
  it('maps routes to page identifiers', () => {
    expect(pageIdentifierFor('/')).toBe('home')
    expect(pageIdentifierFor('/packages')).toBe('packages')
    expect(pageIdentifierFor('/packages/sharm')).toBeNull()
    expect(pageIdentifierFor('/admin')).toBeNull()
  })

  it('sets title, description, keywords, robots, canonical and Open Graph from the stored settings', async () => {
    seoApi.getByRoute.mockImplementation((id) => Promise.resolve({ data: { data: id === 'global'
      ? { meta_title: 'Global', meta_description: 'G desc', canonical_url: 'https://raseel.example', og_image: 'https://img/og.jpg', robots_index: true }
      : { meta_title: 'Packages from the admin', meta_description: 'Edited description', meta_keywords: 'trips, kuwait', robots_index: true } } }))

    await applyPageSeo({ path: '/packages' })

    expect(document.title).toBe('Packages from the admin')
    expect(meta('meta[name="description"]')).toBe('Edited description')
    expect(meta('meta[name="keywords"]')).toBe('trips, kuwait')
    expect(meta('meta[name="robots"]')).toBe('index, follow')
    expect(meta('meta[property="og:image"]')).toBe('https://img/og.jpg')
    expect(document.head.querySelector('link[rel="canonical"]').getAttribute('href')).toBe('https://raseel.example/packages')
  })

  it('a noindex page gets a noindex robots tag', async () => {
    seoApi.getByRoute.mockImplementation((id) => Promise.resolve({ data: { data: id === 'global' ? { robots_index: true } : { meta_title: 'T', robots_index: false } } }))
    await applyPageSeo({ path: '/faq' })
    expect(meta('meta[name="robots"]')).toBe('noindex, nofollow')
  })

  it('falls back to the global settings when the page has none', async () => {
    seoApi.getByRoute.mockImplementation((id) => id === 'global'
      ? Promise.resolve({ data: { data: { meta_title: 'Global title', meta_description: 'Global desc' } } })
      : Promise.reject({ response: { status: 404 } }))
    await applyPageSeo({ path: '/about' })
    expect(document.title).toBe('Global title')
    expect(meta('meta[name="description"]')).toBe('Global desc')
  })

  it('leaves the static title alone when the API is unreachable', async () => {
    seoApi.getByRoute.mockRejectedValue(new Error('offline'))
    await applyPageSeo({ path: '/' })
    expect(document.title).toBe('static route title')
  })
})
