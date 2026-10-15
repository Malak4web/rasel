import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'

const { register } = vi.hoisted(() => ({ register: vi.fn() }))
vi.mock('../../src/services/api.js', () => ({
  b2bApi: { register, getProfile: vi.fn(() => Promise.reject(new Error('offline'))), getAll: vi.fn(() => Promise.reject(new Error('offline'))) },
  bookingsApi: { customerBookings: vi.fn(() => Promise.reject(new Error('offline'))) },
}))

import B2BRegisterView from '../../src/views/b2b/B2BRegisterView.vue'

async function mountView() {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:p(.*)', component: { template: '<div/>' } }] })
  await router.push('/b2b/register')
  return mount(B2BRegisterView, { global: { plugins: [pinia, router] } })
}

async function fill(wrapper, { password = 'Agency-Pass-2026', confirm = password } = {}) {
  const inputs = wrapper.findAll('input')
  const byModel = (i) => inputs[i]
  // order in template: company, CR, license, contact, phone, email, password, confirm
  await byModel(0).setValue('New Horizons')
  await byModel(1).setValue('CR-1')
  await byModel(2).setValue('TR-1')
  await byModel(3).setValue('Fatima')
  await byModel(4).setValue('+965 5555')
  await byModel(5).setValue('new@agency.test')
  await wrapper.find('#b2b-password').setValue(password)
  await wrapper.find('#b2b-password-confirm').setValue(confirm)
}

describe('B2B registration (SEC-04 / FE-17 password)', () => {
  beforeEach(() => { localStorage.clear(); register.mockReset() })

  it('has password and confirmation fields', async () => {
    const wrapper = await mountView()
    expect(wrapper.find('#b2b-password').attributes('type')).toBe('password')
    expect(wrapper.find('#b2b-password-confirm').exists()).toBe(true)
  })

  it('sends the password and never sends commercial terms', async () => {
    register.mockResolvedValue({ data: { data: { agent_code: 'AGT-910', status: 'قيد المراجعة' } } })
    const wrapper = await mountView()
    await fill(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    const payload = register.mock.calls[0][0]
    expect(payload.password).toBe('Agency-Pass-2026')
    expect(payload.password_confirmation).toBe('Agency-Pass-2026')
    for (const key of ['wallet_balance_kwd', 'status', 'commission_rate', 'tier', 'agent_code']) expect(payload).not.toHaveProperty(key)
  })

  it('shows success only after the server accepted the application', async () => {
    register.mockResolvedValue({ data: { data: { agent_code: 'AGT-910' } } })
    const wrapper = await mountView()
    await fill(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.text()).toContain('تم استلام طلب تسجيل الوكالة بنجاح')
  })

  it('shows the server validation errors and no success when the request fails', async () => {
    register.mockRejectedValue({ response: { data: { message: 'The email has already been taken.', errors: { email: ['The email has already been taken.'] } } } })
    const wrapper = await mountView()
    await fill(wrapper)
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.text()).not.toContain('تم استلام طلب تسجيل الوكالة بنجاح')
    expect(wrapper.find('[role="alert"]').text()).toContain('The email has already been taken.')
    expect(JSON.parse(localStorage.getItem('raseel_b2b_agents') || '[]')).toHaveLength(0)
  })

  it('blocks mismatched passwords before calling the server', async () => {
    const wrapper = await mountView()
    await fill(wrapper, { password: 'Agency-Pass-2026', confirm: 'Other-Pass-2026' })
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(register).not.toHaveBeenCalled()
    expect(wrapper.find('[role="alert"]').exists()).toBe(true)
  })
})

describe('FE-17: documents are actually uploaded', () => {
  beforeEach(() => { localStorage.clear(); register.mockReset() })

  it('sends multipart form data with the selected files', async () => {
    register.mockResolvedValue({ data: { data: { agent_code: 'AGT-911' } } })
    const pinia = createPinia()
    setActivePinia(pinia)
    const { useB2BStore } = await import('../../src/stores/b2bStore')
    const cr = new File(['%PDF-1.4'], 'cr.pdf', { type: 'application/pdf' })
    await useB2BStore().registerAgent({ companyName: 'X', contactPerson: 'Y', email: 'x@y.z', phone: '1', password: 'Agency-Pass-2026', passwordConfirmation: 'Agency-Pass-2026', documents: [cr] })
    const body = register.mock.calls[0][0]
    expect(body).toBeInstanceOf(FormData)
    expect(body.getAll('documents[]')).toHaveLength(1)
    expect(body.get('documents[]').name).toBe('cr.pdf')
    expect(body.get('company_name')).toBe('X')
  })

  it('keeps sending JSON when no file is attached', async () => {
    register.mockResolvedValue({ data: { data: { agent_code: 'AGT-912' } } })
    setActivePinia(createPinia())
    const { useB2BStore } = await import('../../src/stores/b2bStore')
    await useB2BStore().registerAgent({ companyName: 'X', contactPerson: 'Y', email: 'x@y.z', phone: '1', password: 'p', passwordConfirmation: 'p', documents: [] })
    expect(register.mock.calls[0][0]).not.toBeInstanceOf(FormData)
  })

  it('rejects an .exe before uploading', async () => {
    const wrapper = await mountView()
    const input = wrapper.find('#b2b-documents')
    const exe = new File(['MZ'], 'virus.exe', { type: 'application/x-msdownload' })
    Object.defineProperty(input.element, 'files', { value: [exe] })
    await input.trigger('change')
    expect(wrapper.find('[role="alert"]').text()).toContain('3')
  })
})
