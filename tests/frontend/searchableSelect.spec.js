import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref, nextTick } from 'vue'
import { searchableSelectDirective } from '../../src/directives/searchableSelect'
import { usePackageDrawer } from '../../src/views/admin/composables/drawers/packageDrawer'

// Every dropdown gets a search box (v-searchable) while the native <select> keeps driving v-model.
const Host = {
  directives: { searchable: searchableSelectDirective },
  setup() {
    const value = ref(2)
    const items = ref([{ id: 1, name: 'مصر' }, { id: 2, name: 'تركيا' }, { id: 3, name: 'الإمارات' }, { id: 4, name: 'جورجيا' }])
    return { value, items }
  },
  template: `
    <div>
      <label for="dest">الوجهة</label>
      <select id="dest" v-searchable v-model="value" class="field">
        <option v-for="d in items" :key="d.id" :value="d.id">{{ d.name }}</option>
      </select>
      <span data-testid="out">{{ value }}</span>
    </div>`
}

const mountHost = () => mount(Host, { attachTo: document.body })
const key = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }))

describe('v-searchable', () => {
  it('keeps the native select in place and shows the current choice on a trigger', async () => {
    const w = mountHost()
    await Promise.resolve()
    const select = w.find('select').element
    const trigger = w.find('.ss-trigger').element
    expect(select.classList.contains('ss-native')).toBe(true)
    expect(select.nextElementSibling.contains(trigger)).toBe(true)
    expect(trigger.textContent).toContain('تركيا')
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox')
    expect(trigger.getAttribute('aria-labelledby')).toContain('dest-label')
    w.unmount()
  })

  it('filters options while typing (Arabic letters normalised) and keeps typed values in v-model', async () => {
    const w = mountHost()
    w.find('.ss-trigger').element.click()
    const search = w.find('.ss-search input').element
    expect(document.activeElement).toBe(search)
    expect(w.findAll('.ss-option')).toHaveLength(4)

    search.value = 'اما' // matches "الإمارات" (hamza ignored)
    search.dispatchEvent(new Event('input'))
    const options = w.findAll('.ss-option')
    expect(options.map(o => o.text())).toEqual(['الإمارات'])

    options[0].element.click()
    await nextTick()
    expect(w.find('[data-testid="out"]').text()).toBe('3')
    expect(typeof w.vm.value).toBe('number')
    expect(w.find('.ss-panel').element.hidden).toBe(true)
    w.unmount()
  })

  it('supports the keyboard and shows an empty state', async () => {
    const w = mountHost()
    const trigger = w.find('.ss-trigger').element
    key(trigger, 'ArrowDown')
    const search = w.find('.ss-search input').element
    key(search, 'ArrowDown')
    key(search, 'Enter')
    await nextTick()
    expect(w.find('[data-testid="out"]').text()).toBe('3')

    trigger.click()
    search.value = 'زززز'
    search.dispatchEvent(new Event('input'))
    expect(w.find('.ss-empty').exists()).toBe(true)
    key(search, 'Escape')
    expect(w.find('.ss-panel').element.hidden).toBe(true)
    expect(document.activeElement).toBe(trigger)
    w.unmount()
  })

  it('follows options loaded later and removes its elements on unmount', async () => {
    const w = mountHost()
    w.vm.items.push({ id: 5, name: 'البوسنة' })
    await nextTick()
    await Promise.resolve()
    w.find('.ss-trigger').element.click()
    expect(w.findAll('.ss-option').map(o => o.text())).toContain('البوسنة')
    w.unmount()
    expect(document.querySelector('.ss-wrap')).toBeNull()
  })
})

describe('package editor destination', () => {
  const ctx = (destinations) => ({
    destStore: { destinations },
    packagesStore: { addPackage: vi.fn().mockResolvedValue({ success: true }), updatePackage: vi.fn().mockResolvedValue({ success: true }) },
    notifyStore: { notify: vi.fn() },
    enOr: (d, k, f) => f,
    activeDrawer: ref(null), drawerMode: ref('add'), drawerTargetId: ref(null), drawerData: ref({})
  })

  it('new packages default to the first existing destination', () => {
    const c = ctx([{ id: 7, name: { ar: 'تركيا', en: 'Turkey' } }])
    usePackageDrawer(c).openPackageDrawer()
    expect(c.drawerData.value.destinationId).toBe(7)
  })

  it('refuses to save without a destination from the list (no silent fallback to Egypt)', async () => {
    const c = ctx([{ id: 7, name: { ar: 'تركيا', en: 'Turkey' } }])
    const drawer = usePackageDrawer(c)
    const ok = await drawer.savePackage({ titleAr: 'برنامج', destinationId: 'unknown' })
    expect(ok).toBe(false)
    expect(c.packagesStore.addPackage).not.toHaveBeenCalled()
    expect(c.notifyStore.notify).toHaveBeenCalledWith(expect.stringContaining('اختر الوجهة'), 'warning', 3500, expect.any(String))
  })
})
