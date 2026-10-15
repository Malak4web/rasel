import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { allowedTabsFor, TAB_PERMISSIONS } from '../../src/utils/adminTabs'

const { authApi } = vi.hoisted(() => ({ authApi: { login: vi.fn(), logout: vi.fn(), me: vi.fn() } }))
vi.mock('../../src/services/api.js', () => ({ authApi, usersApi: {} }))

import { useAuthStore } from '../../src/stores/authStore'

const canFrom = (perms) => (p) => perms.includes(p)

describe('BE-02: dashboard tabs come from server permissions', () => {
  it('seo_specialist (seo.manage only) sees only the SEO tab — not analytics or blog', () => {
    expect(allowedTabsFor(canFrom(['seo.manage']))).toEqual(['seo'])
  })

  it('booking_agent sees bookings only', () => {
    expect(allowedTabsFor(canFrom(['bookings.view', 'bookings.manage']))).toEqual(['bookings'])
  })

  it('an unknown role with no permissions gets no tabs (no super_admin fallback)', () => {
    expect(allowedTabsFor(() => false)).toEqual([])
  })

  it('every tab maps to a permission the backend defines', () => {
    const backendPermissions = ['analytics.view', 'bookings.view', 'bookings.manage', 'bookings.delete', 'b2b.manage', 'packages.view', 'packages.manage', 'destinations.manage', 'offers.manage', 'blog.manage', 'reviews.manage', 'faq.manage', 'seo.manage', 'users.manage', 'portal.access']
    for (const perm of Object.values(TAB_PERMISSIONS)) expect(backendPermissions).toContain(perm)
  })
})

describe('BE-02: authStore.can uses the permissions the server returned', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    authApi.login.mockReset()
  })

  it('a role name alone grants nothing; the permissions list does', async () => {
    authApi.login.mockResolvedValue({ data: { token: 't', user: { id: 1, role: 'seo_specialist', active: true }, permissions: ['seo.manage'] } })
    const auth = useAuthStore()
    await auth.login('seo@raseel.com', 'x')
    expect(auth.can('seo.manage')).toBe(true)
    expect(auth.can('blog.manage')).toBe(false)
    expect(auth.can('analytics.view')).toBe(false)
  })

  it('super_admin is not special-cased in the browser: it has what the server listed', async () => {
    authApi.login.mockResolvedValue({ data: { token: 't', user: { id: 1, role: 'super_admin', active: true }, permissions: ['users.manage'] } })
    const auth = useAuthStore()
    await auth.login('a@raseel.com', 'x')
    expect(auth.can('users.manage')).toBe(true)
    expect(auth.can('seo.manage')).toBe(false)
  })
})
