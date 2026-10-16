import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import { execFileSync } from 'node:child_process'
import { tr } from '../../src/i18n'
import { bookingStatusLabel, agentStatusLabel } from '../../src/utils/statuses'
import { useLanguageStore } from '../../src/stores/languageStore'
import { useNotificationStore } from '../../src/stores/notificationStore'
import LanguageToggle from '../../src/components/LanguageToggle.vue'

// UI-04: the language toggle switches login, admin and customer pages, and the messages.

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

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

describe('tr() and status labels', () => {
  it('follow the language at the moment they are called', () => {
    const lang = useLanguageStore()
    expect(tr('تم الحفظ', 'Saved')).toBe('تم الحفظ')
    expect(bookingStatusLabel('confirmed')).toBe('مؤكد')
    lang.setLanguage('en')
    expect(tr('تم الحفظ', 'Saved')).toBe('Saved')
    expect(bookingStatusLabel('confirmed')).toBe('Confirmed')
    expect(agentStatusLabel('suspended')).toBe('Suspended')
  })

  it('toast default titles follow the language', () => {
    useLanguageStore().setLanguage('en')
    const notify = useNotificationStore()
    notify.notify('x', 'error')
    expect(notify.notifications.at(-1).title).not.toMatch(/[؀-ۿ]/)
  })
})

describe('LanguageToggle', () => {
  it('switches the language and the document direction', async () => {
    const w = mount(LanguageToggle)
    expect(w.text()).toBe('English')
    await w.trigger('click')
    expect(useLanguageStore().currentLang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(w.text()).toBe('عربي')
    await w.trigger('click')
    expect(document.documentElement.dir).toBe('rtl')
  })
})

describe('admin dashboard in English (mounted)', { timeout: 60000 }, () => {
  it('renders the tab, the editor and its validation message in English, and switches back live', async () => {
    localStorage.setItem('raseel_token', 'tok')
    localStorage.setItem('raseel_auth_user', JSON.stringify({ id: 1, name: 'Admin', email: 'a@a', role: 'super_admin', active: true, permissions: ['faq.manage'] }))
    setActivePinia(createPinia())
    useLanguageStore().setLanguage('en')

    const AdminDashboardView = (await import('../../src/views/admin/AdminDashboardView.vue')).default
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/admin', component: AdminDashboardView }, { path: '/:p(.*)*', component: { template: '<div/>' } }] })
    router.push('/admin?tab=faq')
    await router.isReady()
    const w = mount({ template: '<router-view />' }, { global: { plugins: [router], directives: { dialog: {} } }, attachTo: document.body })
    await flushPromises()

    expect(w.find('[dir]').attributes('dir')).toBe('ltr')
    expect(w.text()).toContain('Frequently Asked Questions')
    await w.findAll('button').find(b => /Add/.test(b.text())).trigger('click')
    const editor = w.find('form, .space-y-4')
    expect(editor.exists()).toBe(true)

    // The save button with an empty question gives an English warning
    const save = w.findAll('button').filter(b => /Save|Add|Publish|Create/i.test(b.text())).at(-1)
    await save.trigger('click')
    await flushPromises()
    expect(useNotificationStore().notifications.at(-1).message).toBe('Please enter the question text to continue')

    useLanguageStore().setLanguage('ar')
    await flushPromises()
    expect(w.find('[dir]').attributes('dir')).toBe('rtl')
    expect(w.text()).toContain('إدارة الأسئلة الشائعة (FAQ)')
    w.unmount()
  })
})

describe('untranslated text guard', () => {
  it('keeps the login, admin, customer and B2B pages translated (only default record content may stay Arabic-only)', () => {
    const out = execFileSync(process.execPath, ['scripts/find-untranslated.mjs', 'src/views/admin', 'src/views/LoginView.vue', 'src/views/customer', 'src/views/b2b', 'src/components', 'src/stores/notificationStore.js'], { encoding: 'utf8' })
    const total = Number(out.match(/(\d+) untranslated strings/)[1])
    // 85: includes the language switch label "عربي" (a language is named in its own script) in the Navbar and the phone "More" sheet
    expect(total).toBeLessThanOrEqual(85)
  })
})
