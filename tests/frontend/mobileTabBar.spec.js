import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import MobileTabBar from '../../src/components/MobileTabBar.vue'
import AppIcon from '../../src/components/ui/AppIcon.vue'
import { dialogDirective } from '../../src/directives/dialog'
import { useBookingStore } from '../../src/stores/bookingStore'

// Phones get app-style navigation: bottom tabs, a raised "book" action and a "More" sheet.
const Page = { template: '<div/>' }
const paths = ['/', '/packages', '/destinations', '/offers', '/about', '/reviews', '/blog', '/faq', '/contact', '/booking', '/policies', '/b2b', '/b2b/register', '/login']

async function mountAt(path, props = {}) {
  const router = createRouter({ history: createMemoryHistory(), routes: paths.map(p => ({ path: p, component: Page })) })
  router.push(path)
  await router.isReady()
  const w = mount(MobileTabBar, { props, attachTo: document.body, global: { plugins: [router], components: { AppIcon }, directives: { dialog: dialogDirective } } })
  return { w, router }
}

beforeEach(() => setActivePinia(createPinia()))

describe('MobileTabBar', () => {
  it('marks the current tab and opens booking from the middle action', async () => {
    const { w } = await mountAt('/packages')
    const active = w.findAll('.tab.is-active')
    expect(active).toHaveLength(1)
    expect(active[0].text()).toContain('البرامج')

    await w.findAll('.tabbar button')[0].trigger('click')
    expect(useBookingStore().isModalOpen).toBe(true)
    w.unmount()
  })

  it('opens the More sheet with every other page and closes it on navigation', async () => {
    const { w, router } = await mountAt('/')
    await w.findAll('.tabbar button').at(-1).trigger('click')
    const sheet = document.getElementById('more-sheet')
    expect(sheet).not.toBeNull()
    for (const label of ['العروض', 'من نحن', 'التقييمات', 'المدونة', 'الأسئلة الشائعة', 'تواصل معنا', 'تسجيل الدخول']) {
      expect(sheet.textContent).toContain(label)
    }

    await router.push('/faq')
    await flushPromises()
    expect(document.getElementById('more-sheet')).toBeNull()
    w.unmount()
  })

  it('stays out of the way on pages with their own action bar', async () => {
    const { w } = await mountAt('/', { hidden: true })
    expect(w.find('.tabbar').exists()).toBe(false)
    w.unmount()
  })
})
