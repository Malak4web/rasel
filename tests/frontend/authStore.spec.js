import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { authApi, usersApi } = vi.hoisted(() => ({
  authApi: { login: vi.fn(), logout: vi.fn(), me: vi.fn() },
  usersApi: { getAll: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
}))
vi.mock('../../src/services/api.js', () => ({ authApi, usersApi }))

import { useAuthStore } from '../../src/stores/authStore'

const apiUser = (over = {}) => ({ id: 7, name: 'Staff', email: 's@raseel.com', role: 'booking_agent', active: true, ...over })

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  for (const fn of [...Object.values(authApi), ...Object.values(usersApi)]) fn.mockReset()
})

describe('SEC-05: fresh browser is a guest', () => {
  it('is not logged in and has no user', () => {
    const auth = useAuthStore()
    expect(auth.isLoggedIn).toBe(false)
    expect(auth.currentUser).toBeNull()
  })

  it('has a guest role with no permissions', () => {
    const auth = useAuthStore()
    expect(auth.currentRole.id).toBe('guest')
    for (const p of ['analytics.view', 'users.manage', 'bookings.manage', 'b2b.manage']) expect(auth.can(p)).toBe(false)
  })

  it('ignores the legacy demo flags in localStorage', () => {
    localStorage.setItem('raseel_auth_logged_in', 'true')
    localStorage.setItem('raseel_admin_user_id', '"usr-1"')
    expect(useAuthStore().isLoggedIn).toBe(false)
  })

  it('does not trust a cached user without a token', () => {
    localStorage.setItem('raseel_auth_user', JSON.stringify({ id: 1, role: 'super_admin', active: true }))
    expect(useAuthStore().isLoggedIn).toBe(false)
  })
})

describe('SEC-06: no account switching', () => {
  it('exposes no switchUser / loginAsRole', () => {
    const auth = useAuthStore()
    expect(auth.switchUser).toBeUndefined()
    expect(auth.loginAsRole).toBeUndefined()
  })

  it('does not ship a list of staff accounts', () => {
    expect(useAuthStore().users).toEqual([])
  })
})

describe('SEC-07: no offline login', () => {
  it('fails when the server is unreachable', async () => {
    authApi.login.mockRejectedValue(Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' }))
    const auth = useAuthStore()
    const res = await auth.login('s@raseel.com', 'anything')
    expect(res.success).toBe(false)
    expect(auth.isLoggedIn).toBe(false)
  })

  it('fails on 401 with the server message', async () => {
    authApi.login.mockRejectedValue({ response: { status: 401, data: { message: 'Invalid credentials.' } } })
    const res = await useAuthStore().login('s@raseel.com', 'wrong')
    expect(res).toMatchObject({ success: false, message: 'Invalid credentials.' })
  })

  it('logs in only with a server token', async () => {
    authApi.login.mockResolvedValue({ data: { token: 'tok-1', user: apiUser() } })
    const auth = useAuthStore()
    const res = await auth.login('s@raseel.com', 'right')
    expect(res.success).toBe(true)
    expect(auth.isLoggedIn).toBe(true)
    expect(localStorage.getItem('raseel_token')).toBe('tok-1')
  })
})

describe('session verification', () => {
  it('drops a stale token when /auth/me says 401', async () => {
    localStorage.setItem('raseel_token', 'stale')
    localStorage.setItem('raseel_auth_user', JSON.stringify(apiUser({ role: 'super_admin' })))
    authApi.me.mockRejectedValue({ response: { status: 401 } })
    const auth = useAuthStore()
    expect(await auth.ensureSession()).toBe(false)
    expect(auth.isLoggedIn).toBe(false)
    expect(localStorage.getItem('raseel_token')).toBeNull()
  })

  it('takes the role from the server, not from the cache', async () => {
    localStorage.setItem('raseel_token', 'tok')
    localStorage.setItem('raseel_auth_user', JSON.stringify(apiUser({ role: 'super_admin' })))
    authApi.me.mockResolvedValue({ data: { user: apiUser({ role: 'booking_agent' }) } })
    const auth = useAuthStore()
    expect(await auth.ensureSession()).toBe(true)
    expect(auth.currentUser.role).toBe('booking_agent')
  })

  it('clears the session when the API client reports 401', async () => {
    authApi.login.mockResolvedValue({ data: { token: 'tok-1', user: apiUser() } })
    const auth = useAuthStore()
    await auth.login('s@raseel.com', 'right')
    window.dispatchEvent(new CustomEvent('raseel_unauthorized'))
    expect(auth.isLoggedIn).toBe(false)
  })
})

describe('SEC-10: user management goes through the API', () => {
  it('deactivating a user calls PUT /admin/users/{id} with active=false', async () => {
    usersApi.getAll.mockResolvedValue({ data: { data: [apiUser({ id: 9 })] } })
    usersApi.update.mockResolvedValue({ data: { data: apiUser({ id: 9, active: false }) } })
    const auth = useAuthStore()
    await auth.fetchUsers()
    const res = await auth.toggleUserActive(9)
    expect(usersApi.update).toHaveBeenCalledWith(9, { active: false })
    expect(res.success).toBe(true)
    expect(auth.users[0].active).toBe(false)
  })

  it('reports a server refusal instead of changing local state', async () => {
    usersApi.getAll.mockResolvedValue({ data: { data: [apiUser({ id: 9 })] } })
    usersApi.update.mockRejectedValue({ response: { status: 403, data: { message: 'Forbidden.' } } })
    const auth = useAuthStore()
    await auth.fetchUsers()
    const res = await auth.toggleUserActive(9)
    expect(res).toMatchObject({ success: false, message: 'Forbidden.' })
    expect(auth.users[0].active).toBe(true)
  })

  it('editing a user updates it instead of creating a duplicate (FE-08)', async () => {
    usersApi.getAll.mockResolvedValue({ data: { data: [apiUser({ id: 9 })] } })
    usersApi.update.mockResolvedValue({ data: { data: apiUser({ id: 9, name: 'Renamed' }) } })
    const auth = useAuthStore()
    await auth.fetchUsers()
    await auth.updateUser(9, { name: 'Renamed' })
    expect(usersApi.create).not.toHaveBeenCalled()
    expect(auth.users).toHaveLength(1)
    expect(auth.users[0].name).toBe('Renamed')
  })
})
