import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import App from '../../src/App.vue'
import { useNotificationStore } from '../../src/stores/notificationStore'

// UI-05 / UI-06: pages with their own header drop the public chrome; toasts never sit on the WhatsApp button.
const Page = { template: '<div class="page"/>' }
const makeRouter = () => createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', component: Page },
    { path: '/packages', component: Page },
    { path: '/packages/:slug', name: 'PackageDetail', component: Page },
    { path: '/login', component: Page, meta: { layout: 'app' } },
    { path: '/customer/dashboard', component: Page, meta: { layout: 'app' } },
    { path: '/admin', component: Page, meta: { layout: 'app' } }
  ]
})

const stubs = {
  Navbar: { template: '<nav data-testid="navbar"/>' },
  Footer: { template: '<footer data-testid="footer"/>' },
  QuickBookingModal: { template: '<div data-testid="quick-booking"/>' },
  WhatsAppFloatingButton: { template: '<div data-testid="whatsapp"/>' },
  MobileTabBar: { props: ['hidden'], template: '<nav data-testid="tabbar" :data-hidden="hidden"/>' }
}

async function mountAt(path) {
  const router = makeRouter()
  router.push(path)
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [router], stubs } })
  await flushPromises()
  return wrapper
}

beforeEach(() => setActivePinia(createPinia()))

describe('App layout', () => {
  it.each(['/', '/packages'])('shows the public Navbar, Footer and WhatsApp on %s', async (path) => {
    const w = await mountAt(path)
    for (const id of ['navbar', 'footer', 'whatsapp', 'quick-booking', 'tabbar']) expect(w.find(`[data-testid="${id}"]`).exists()).toBe(true)
    expect(w.classes()).toContain('has-tabbar')
  })

  it.each(['/login', '/customer/dashboard', '/admin'])('hides the public chrome on %s', async (path) => {
    const w = await mountAt(path)
    for (const id of ['navbar', 'footer', 'whatsapp', 'quick-booking', 'tabbar']) expect(w.find(`[data-testid="${id}"]`).exists()).toBe(false)
    expect(w.classes()).not.toContain('has-tabbar')
  })

  it('stacks toasts above the WhatsApp button on public pages', async () => {
    const w = await mountAt('/')
    useNotificationStore().notifications.push({ id: 1, type: 'success', title: 't', message: 'm' })
    await flushPromises()
    const stack = w.find('[data-testid="toast-stack"]')
    expect(stack.classes()).toContain('md:bottom-24') // above the phone tab bar below md
    expect(stack.classes()).not.toContain('bottom-6')
  })

  it('swaps the phone tabs for the page action bar on package details', async () => {
    const w = await mountAt('/packages/turkey')
    expect(w.find('[data-testid="tabbar"]').attributes('data-hidden')).toBe('true')
    expect(w.classes()).toContain('has-actionbar')
  })

  it('keeps toasts at the bottom where no WhatsApp button is shown', async () => {
    const w = await mountAt('/admin')
    expect(w.find('[data-testid="toast-stack"]').classes()).toContain('bottom-6')
  })
})
