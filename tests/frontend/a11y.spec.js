import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref, nextTick } from 'vue'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { dialogDirective } from '../../src/directives/dialog'

// UI-08 / UI-09 / UI-10 accessibility checks.

describe('v-dialog directive (UI-10)', () => {
  // jsdom has no layout; treat every element as visible so the focus trap sees the controls
  let restore
  beforeAll(() => {
    const orig = Element.prototype.getClientRects
    Element.prototype.getClientRects = function () { return [{}] }
    restore = () => { Element.prototype.getClientRects = orig }
  })
  afterAll(() => restore())

  const Host = {
    directives: { dialog: dialogDirective },
    props: ['onClose'],
    setup() { return { open: ref(true) } },
    template: `
      <div>
        <button id="opener" @click="open = true">open</button>
        <div v-if="open" v-dialog="() => { open = false; onClose && onClose() }" data-testid="dlg">
          <h3>عنوان المودال</h3>
          <input id="first" />
          <button id="last">حفظ</button>
        </div>
      </div>`
  }

  const mountOpen = async (onClose) => {
    const w = mount(Host, { props: { onClose }, attachTo: document.body })
    w.vm.open = false
    await nextTick()
    w.find('#opener').element.focus()
    w.vm.open = true
    await nextTick()
    return w
  }

  it('has dialog semantics and is labelled by its heading', async () => {
    const w = await mountOpen()
    const dlg = w.find('[data-testid="dlg"]').element
    expect(dlg.getAttribute('role')).toBe('dialog')
    expect(dlg.getAttribute('aria-modal')).toBe('true')
    expect(document.getElementById(dlg.getAttribute('aria-labelledby')).textContent).toBe('عنوان المودال')
    w.unmount()
  })

  it('moves focus inside, traps Tab, and returns focus to the opener on Escape', async () => {
    const onClose = vi.fn()
    const w = await mountOpen(onClose)
    const dlg = w.find('[data-testid="dlg"]').element
    expect(document.activeElement.id).toBe('first')

    document.getElementById('last').focus()
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    document.activeElement.dispatchEvent(tab)
    expect(tab.defaultPrevented).toBe(true)
    expect(document.activeElement.id).toBe('first')

    const shiftTab = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true })
    document.activeElement.dispatchEvent(shiftTab)
    expect(document.activeElement.id).toBe('last')

    dlg.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(w.find('[data-testid="dlg"]').exists()).toBe(false)
    expect(document.activeElement.id).toBe('opener')
    w.unmount()
  })
})

const vueFiles = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? vueFiles(p) : (n.endsWith('.vue') ? [p] : [])
})

describe('templates (UI-08 / UI-09 / UI-10)', () => {
  it('every <label> is linked to its control', () => {
    const out = execFileSync(process.execPath, ['scripts/link-form-labels.mjs'], { encoding: 'utf8' })
    expect(out.trim()).toBe('would link 0 labels')
  })

  it('every icon-only button or link has an accessible name', () => {
    const unnamed = []
    for (const file of vueFiles('src')) {
      const src = readFileSync(file, 'utf8')
      for (const m of src.matchAll(/<(button|a)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
        const [, , attrs, inner] = m
        if (/aria-label|\stitle=|:title=/.test(attrs)) continue
        // Visible text: literal letters/digits or any {{ }} interpolation
        const text = inner.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ')
        if (/\{\{|[؀-ۿa-zA-Z0-9]/.test(text)) continue
        unnamed.push(`${file}:${src.slice(0, m.index).split('\n').length}`)
      }
    }
    expect(unnamed).toEqual([])
  })

  it('every full-screen modal uses v-dialog', () => {
    const missing = []
    let checked = 0
    for (const file of vueFiles('src')) {
      const src = readFileSync(file, 'utf8')
      // Quoted attribute values may contain '>' (v-dialog="() => ...")
      for (const m of src.matchAll(/<div\b((?:[^>"]|"[^"]*")*)>/g)) {
        // the admin sidebar backdrop is a click-catcher, not a dialog
        if (!/class="fixed inset-0/.test(m[1]) || /lg:hidden/.test(m[1])) continue
        checked++
        if (!/v-dialog/.test(m[1])) missing.push(`${file}:${src.slice(0, m.index).split('\n').length}`)
      }
    }
    expect(missing).toEqual([])
    expect(checked).toBeGreaterThanOrEqual(11)
  })
})
