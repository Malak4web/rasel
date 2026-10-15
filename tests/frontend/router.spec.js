import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { authApi } = vi.hoisted(() => ({ authApi: { login: vi.fn(), logout: vi.fn(), me: vi.fn() } }))
vi.mock('../../src/services/api.js', () => ({ authApi, usersApi: {} }))

// The guard is under test, not the pages: stub every lazily-loaded view.
vi.mock('../../src/views/admin/AdminDashboardView.vue', () => ({ default: { template: '<div/>' } }))
vi.mock('../../src/views/customer/CustomerDashboardView.vue', () => ({ default: { template: '<div/>' } }))
vi.mock('../../src/views/b2b/B2BPortalView.vue', () => ({ default: { template: '<div/>' } }))
vi.mock('../../src/views/LoginView.vue', () => ({ default: { template: '<div/>' } }))
vi.mock('../../src/views/HomeView.vue', () => ({ default: { template: '<div/>' } }))
vi.mock('../../src/views/PackagesView.vue', () => ({ default: { template: '<div/>' } }))

import router from '../../src/router/index.js'

const session = (role) => {
  localStorage.setItem('raseel_token', 'tok')
  localStorage.setItem('raseel_auth_user', JSON.stringify({ id: 1, role, active: true }))
  authApi.me.mockResolvedValue({ data: { user: { id: 1, name: 'x', email: 'x@x', role, active: true } } })
}

beforeEach(async () => {
  localStorage.clear()
  setActivePinia(createPinia())
  authApi.me.mockReset()
  await router.push('/')
})

describe('router guard (SEC-05 / SEC-11)', () => {
  it('sends an anonymous visitor from /admin to /login', async () => {
    await router.push('/admin')
    expect(router.currentRoute.value.path).toBe('/login')
    expect(router.currentRoute.value.query.redirect).toBe('/admin')
  })

  it('sends a forged token (rejected by /auth/me) to /login', async () => {
    localStorage.setItem('raseel_token', 'forged')
    localStorage.setItem('raseel_auth_user', JSON.stringify({ id: 1, role: 'super_admin', active: true }))
    authApi.me.mockRejectedValue({ response: { status: 401 } })
    await router.push('/admin')
    expect(router.currentRoute.value.path).toBe('/login')
  })

  it('lets verified staff into /admin', async () => {
    session('operations_manager')
    await router.push('/admin')
    expect(router.currentRoute.value.path).toBe('/admin')
  })

  it('keeps customers out of /admin', async () => {
    session('customer')
    await router.push('/admin')
    expect(router.currentRoute.value.path).toBe('/customer/dashboard')
  })

  it('sends an anonymous visitor from /b2b to /login', async () => {
    await router.push('/b2b')
    expect(router.currentRoute.value.path).toBe('/login')
  })

  it('lets a verified customer into /b2b', async () => {
    session('customer')
    await router.push('/b2b')
    expect(router.currentRoute.value.path).toBe('/b2b')
  })

  it('leaves public pages open', async () => {
    await router.push('/packages')
    expect(router.currentRoute.value.path).toBe('/packages')
  })
})
