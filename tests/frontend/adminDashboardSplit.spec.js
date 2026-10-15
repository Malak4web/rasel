import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { useAdminDrawerSubmit } from '../../src/views/admin/composables/useAdminDrawerSubmit'
import { useFaqDrawer } from '../../src/views/admin/composables/drawers/faqDrawer'

// UI-01: AdminDashboardView split into tab/editor/modal components and domain composables.

// Every API call resolves with an empty list, so the dashboard can mount without a server.
vi.mock('../../src/services/api.js', async (importOriginal) => {
  const real = await importOriginal()
  const empty = () => Promise.resolve({ data: { data: [] } })
  const mocked = {}
  for (const [name, value] of Object.entries(real)) {
    mocked[name] = value && typeof value === 'object' && name.endsWith('Api')
      ? Object.fromEntries(Object.keys(value).map(k => [k, vi.fn(empty)]))
      : value
  }
  return mocked
})

const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? walk(p) : [p]
})

describe('admin dashboard structure', () => {
  it('has no file over 500 lines', () => {
    const big = walk('src/views/admin').map(f => [f, readFileSync(f, 'utf8').split('\n').length]).filter(([, n]) => n > 500)
    expect(big).toEqual([])
  })

  it('gives every drawer type its own saver', () => {
    const ctx = { activeDrawer: { value: null }, drawerData: { value: {} }, closeDrawer: vi.fn() }
    for (const t of ['Agent', 'Destination', 'Offer', 'Blog', 'Review', 'Faq', 'Package', 'User', 'PageSeo']) ctx[`save${t}`] = vi.fn()
    expect(() => useAdminDrawerSubmit(ctx)).not.toThrow()
  })
})

describe('drawer submit (the old 300-line if/else)', () => {
  const makeCtx = (result) => {
    const ctx = { activeDrawer: { value: 'faq' }, drawerData: { value: { question: 'q' } }, closeDrawer: vi.fn() }
    for (const t of ['Agent', 'Destination', 'Offer', 'Blog', 'Review', 'Faq', 'Package', 'User', 'PageSeo']) ctx[`save${t}`] = vi.fn().mockResolvedValue(result)
    return ctx
  }

  it('calls only the saver of the open drawer with its data, and closes on success', async () => {
    const ctx = makeCtx(true)
    await useAdminDrawerSubmit(ctx).submitActiveDrawer()
    expect(ctx.saveFaq).toHaveBeenCalledWith({ question: 'q' })
    expect(ctx.saveOffer).not.toHaveBeenCalled()
    expect(ctx.closeDrawer).toHaveBeenCalledTimes(1)
  })

  it('keeps the drawer open when the saver refuses', async () => {
    const ctx = makeCtx(false)
    await useAdminDrawerSubmit(ctx).submitActiveDrawer()
    expect(ctx.closeDrawer).not.toHaveBeenCalled()
  })

  it('does nothing for an unknown drawer type', async () => {
    const ctx = makeCtx(true)
    ctx.activeDrawer.value = 'nope'
    await useAdminDrawerSubmit(ctx).submitActiveDrawer()
    expect(ctx.closeDrawer).not.toHaveBeenCalled()
  })
})

describe('FAQ saver', () => {
  const makeCtx = (mode, storeResult = { success: true }) => ({
    faqStore: { updateFaq: vi.fn().mockResolvedValue(storeResult), addFaq: vi.fn().mockResolvedValue(storeResult) },
    notifyStore: { notify: vi.fn() },
    enOr: (d, key, fallback) => d.en?.[key] || fallback,
    activeDrawer: { value: 'faq' }, drawerMode: { value: mode }, drawerTargetId: { value: 6 }, drawerData: { value: {} }
  })

  it('rejects an empty question without calling the server', async () => {
    const ctx = makeCtx('add')
    expect(await useFaqDrawer(ctx).saveFaq({ question: '' })).toBe(false)
    expect(ctx.faqStore.addFaq).not.toHaveBeenCalled()
    expect(ctx.notifyStore.notify).toHaveBeenCalledWith(expect.stringContaining('نص السؤال'), 'warning', 3500, 'حقل مطلوب')
  })

  it('updates the edited FAQ and keeps the English text', async () => {
    const ctx = makeCtx('edit')
    const ok = await useFaqDrawer(ctx).saveFaq({ category: 'عام', question: 'س', answer: 'ج', en: { question: 'Q' } })
    expect(ok).toBe(true)
    expect(ctx.faqStore.updateFaq).toHaveBeenCalledWith(6, { category: { ar: 'عام', en: 'عام' }, question: { ar: 'س', en: 'Q' }, answer: { ar: 'ج', en: 'ج' } })
  })

  it('returns false and shows the server message on failure', async () => {
    const ctx = makeCtx('add', { success: false, message: 'خطأ من الخادم' })
    expect(await useFaqDrawer(ctx).saveFaq({ question: 'س', answer: 'ج', category: 'عام', en: {} })).toBe(false)
    expect(ctx.notifyStore.notify).toHaveBeenCalledWith('خطأ من الخادم', 'error', 5000, 'الأسئلة الشائعة')
  })
})

describe('AdminDashboardView (mounted)', { timeout: 60000 }, () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('raseel_token', 'tok')
    localStorage.setItem('raseel_auth_user', JSON.stringify({
      id: 1, name: 'Admin', email: 'a@a', role: 'super_admin', active: true,
      permissions: ['analytics.view', 'bookings.view', 'b2b.manage', 'packages.manage', 'destinations.manage', 'offers.manage', 'blog.manage', 'reviews.manage', 'faq.manage', 'seo.manage', 'users.manage']
    }))
    setActivePinia(createPinia())
  })

  it('renders every tab and opens an editor through the shared context', async () => {
    const AdminDashboardView = (await import('../../src/views/admin/AdminDashboardView.vue')).default
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/admin', component: AdminDashboardView }, { path: '/:p(.*)*', component: { template: '<div/>' } }] })
    router.push('/admin?tab=faq')
    await router.isReady()
    const wrapper = mount({ template: '<router-view />' }, { global: { plugins: [router], directives: { dialog: {} } }, attachTo: document.body })
    await flushPromises()

    expect(wrapper.text()).toContain('إدارة الأسئلة الشائعة (FAQ)')
    await wrapper.findAll('button').find(b => b.text().includes('إضافة سؤال')).trigger('click')
    expect(wrapper.text()).toContain('التصنيف')

    // Every tab component mounts (sidebar navigation goes through the same context)
    for (const tab of ['analytics', 'bookings', 'b2b', 'packages', 'destinations', 'offers', 'blog', 'reviews', 'seo', 'users']) {
      await router.push(`/admin?tab=${tab}`)
      await flushPromises()
      expect(wrapper.find('main section').exists(), tab).toBe(true)
    }
    wrapper.unmount()
  })
})
