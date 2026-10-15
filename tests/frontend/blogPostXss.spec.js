import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import { sanitizeHtml } from '../../src/utils/sanitizeHtml'

const { post } = vi.hoisted(() => ({ post: { value: null } }))
vi.mock('../../src/stores/blogStore', () => ({
  useBlogStore: () => ({ posts: [post.value], getPostBySlug: () => post.value, fetchPosts: vi.fn(), fetchPostBySlug: vi.fn() }),
}))
vi.mock('../../src/stores/bookingStore', () => ({ useBookingStore: () => ({ openQuickBooking: vi.fn() }) }))
vi.mock('../../src/stores/languageStore', () => ({ useLanguageStore: () => ({ currentLang: 'ar', t: (o) => (typeof o === 'object' ? o.ar : o) }) }))

import BlogPostView from '../../src/views/BlogPostView.vue'

describe('SEC-08: sanitizeHtml', () => {
  it.each([
    ['<img src=x onerror="alert(1)">', 'onerror'],
    ['<script>alert(1)</script>', '<script'],
    ['<a href="javascript:alert(1)">x</a>', 'javascript:'],
    ['<svg onload="alert(1)"></svg>', 'onload'],
    ['<iframe src="//evil"></iframe>', '<iframe'],
  ])('removes %s', (input, forbidden) => {
    expect(sanitizeHtml(input).toLowerCase()).not.toContain(forbidden)
  })

  it('keeps article formatting', () => {
    const out = sanitizeHtml('<h2>t</h2><p><strong>b</strong></p><ul><li>i</li></ul>')
    expect(out).toBe('<h2>t</h2><p><strong>b</strong></p><ul><li>i</li></ul>')
  })
})

describe('SEC-08: BlogPostView renders sanitized HTML', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('does not inject an onerror handler into the DOM', async () => {
    post.value = {
      id: 1, slug: 'x', title: { ar: 't', en: 't' }, category: { ar: 'c', en: 'c' }, summary: { ar: 's', en: 's' },
      content: { ar: '<p>مرحبا</p><img src="x" onerror="window.__pwned = true">', en: '' },
      coverImage: '', author: 'a', readTime: '1', date: '2026-01-01',
    }
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/blog/:slug', component: BlogPostView }, { path: '/:p(.*)', component: { template: '<div/>' } }] })
    await router.push('/blog/x')
    const wrapper = mount(BlogPostView, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.html()).toContain('مرحبا')
    expect(wrapper.html()).not.toContain('onerror')
  })
})
