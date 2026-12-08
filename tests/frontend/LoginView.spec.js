import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'

const login = vi.fn()
vi.mock('../../src/stores/authStore', () => ({
  useAuthStore: () => ({ isLoggedIn: false, currentUser: null, currentRole: {}, login, logout: vi.fn() }),
}))
vi.mock('../../src/stores/b2bStore', () => ({ useB2BStore: () => ({ setCurrentAgent: vi.fn() }) }))
vi.mock('../../src/stores/languageStore', () => ({ useLanguageStore: () => ({ currentLang: 'ar', isRtl: true, toggleLanguage: vi.fn(), t: (o) => (typeof o === 'string' ? o : o?.ar ?? '') }) }))
vi.mock('../../src/stores/notificationStore', () => ({ useNotificationStore: () => ({ notify: vi.fn() }) }))

import LoginView from '../../src/views/LoginView.vue'

async function mountLogin() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/login', component: LoginView },
      { path: '/:any(.*)', component: { template: '<div />' } },
    ],
  })
  router.push('/login')
  await router.isReady()
  return mount(LoginView, { global: { plugins: [router] } })
}

describe('LoginView (SEC-01)', () => {
  beforeEach(() => login.mockReset())

  it('does not prefill email or password', async () => {
    const wrapper = await mountLogin()
    expect(wrapper.find('input[type="email"]').element.value).toBe('')
    expect(wrapper.find('input[type="password"]').element.value).toBe('')
  })

  it('does not reveal any shared password', async () => {
    const html = (await mountLogin()).html()
    expect(html).not.toContain('password123')
    expect(html).not.toContain('123456')
  })

  it('has no one-click "direct login" role buttons', async () => {
    const wrapper = await mountLogin()
    expect(wrapper.html()).not.toContain('دخول مباشر')
    expect(wrapper.findAll('button[type="button"]').some(b => b.text().includes('SUPER ADMIN'))).toBe(false)
  })

  it('submits exactly the credentials the user typed', async () => {
    login.mockResolvedValue({ success: false, message: 'Invalid credentials.' })
    const wrapper = await mountLogin()
    await wrapper.find('input[type="email"]').setValue('someone@raseel.com')
    await wrapper.find('input[type="password"]').setValue('typed-secret')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(login).toHaveBeenCalledTimes(1)
    expect(login).toHaveBeenCalledWith('someone@raseel.com', 'typed-secret', true)
    expect(wrapper.text()).toContain('Invalid credentials.')
  })
})
