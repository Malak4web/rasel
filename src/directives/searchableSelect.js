// v-searchable: turns a native <select> into a searchable dropdown without replacing it.
// The <select> stays where Vue rendered it (v-model, forms, labels and tests keep working; it is
// only visually hidden); a trigger button and a popup listbox with a search box are inserted
// right after it, and choosing an option sets the
// select's selected option and dispatches `change`, so Vue's v-model (typed values included)
// updates exactly as with the native control.

const T = {
  ar: { search: 'ابحث…', empty: 'لا توجد نتائج' },
  en: { search: 'Search…', empty: 'No results' }
}
const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'ar')

// Arabic-friendly normalisation: ignore diacritics/tatweel and unify alef, yaa and taa marbuta
const norm = (s) => String(s || '')
  .toLowerCase()
  .replace(/[ً-ٰٟـ]/g, '')
  .replace(/[أإآٱ]/g, 'ا')
  .replace(/ى/g, 'ي')
  .replace(/ة/g, 'ه')
  .trim()

let seq = 0

function readOptions(select) {
  return [...select.options].map((o, index) => ({ index, label: o.textContent.trim(), disabled: o.disabled, selected: o.selected }))
}

function build(select) {
  const id = `ss-${++seq}`
  // Sizing/flex classes go on the wrapper so it takes the select's place in the layout
  const LAYOUT = /^(?:[a-z0-9]+:)*(?:w-|min-w-|max-w-|flex-|grow|shrink|basis-|col-|row-|self-|order-|m[xytrblse]?-|-m[xytrblse]?-)/
  const classes = [...select.classList]
  const layout = classes.filter(c => LAYOUT.test(c))
  const look = classes.filter(c => !LAYOUT.test(c))
  const wrap = document.createElement('div')
  wrap.className = ['ss-wrap', ...layout].join(' ')
  if (!layout.some(c => /(^|:)w-/.test(c)) && (look.includes('field') || getComputedStyle(select).display === 'block')) wrap.classList.add('w-full')

  const trigger = document.createElement('button')
  trigger.type = 'button'
  trigger.className = [...look, 'ss-trigger'].join(' ')
  trigger.setAttribute('aria-haspopup', 'listbox')
  trigger.setAttribute('aria-expanded', 'false')
  trigger.setAttribute('aria-controls', `${id}-list`)
  trigger.innerHTML = '<span class="ss-value"></span><svg class="ss-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'

  // The label stays linked to the select; it also names the trigger
  if (select.id) {
    const label = [...document.getElementsByTagName('label')].find(l => l.htmlFor === select.id)
    if (label) {
      label.id ||= `${select.id}-label`
      trigger.setAttribute('aria-labelledby', `${label.id} ${id}-value`)
      label.addEventListener('click', (e) => { e.preventDefault(); trigger.focus() })
    }
  }
  trigger.querySelector('.ss-value').id = `${id}-value`

  const panel = document.createElement('div')
  panel.className = 'ss-panel'
  panel.hidden = true
  panel.innerHTML = `<div class="ss-search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15z"/><path d="M16 16l5 5"/></svg><input type="search" autocomplete="off" spellcheck="false" aria-autocomplete="list" aria-controls="${id}-list"></div><ul class="ss-list" role="listbox" id="${id}-list"></ul>`
  const search = panel.querySelector('input')
  const list = panel.querySelector('ul')

  // Never move the select itself: Vue owns its position and removes it on unmount
  select.after(wrap)
  wrap.appendChild(trigger)
  wrap.appendChild(panel)
  select.classList.add('ss-native')
  select.tabIndex = -1
  select.setAttribute('aria-hidden', 'true')

  const state = { open: false, active: -1, visible: [] }

  const sync = () => {
    const opts = readOptions(select)
    const current = opts.find(o => o.selected) || opts[0]
    trigger.querySelector('.ss-value').textContent = current ? current.label : ''
    trigger.disabled = select.disabled
  }

  const render = () => {
    const q = norm(search.value)
    state.visible = readOptions(select).filter(o => !q || norm(o.label).includes(q))
    list.innerHTML = ''
    if (!state.visible.length) {
      const li = document.createElement('li')
      li.className = 'ss-empty'
      li.textContent = T[lang()].empty
      list.appendChild(li)
      return
    }
    if (state.active >= state.visible.length) state.active = state.visible.length - 1
    state.visible.forEach((o, i) => {
      const li = document.createElement('li')
      li.id = `${id}-opt-${o.index}`
      li.setAttribute('role', 'option')
      li.setAttribute('aria-selected', o.selected ? 'true' : 'false')
      if (o.disabled) li.setAttribute('aria-disabled', 'true')
      li.className = 'ss-option' + (o.selected ? ' is-selected' : '') + (i === state.active ? ' is-active' : '') + (o.disabled ? ' is-disabled' : '')
      li.textContent = o.label
      li.addEventListener('mousedown', (e) => e.preventDefault())
      li.addEventListener('click', () => choose(o))
      list.appendChild(li)
    })
    const activeEl = list.children[state.active]
    if (activeEl) {
      search.setAttribute('aria-activedescendant', activeEl.id)
      activeEl.scrollIntoView?.({ block: 'nearest' })
    } else {
      search.removeAttribute('aria-activedescendant')
    }
  }

  const open = () => {
    if (select.disabled || state.open) return
    state.open = true
    search.placeholder = T[lang()].search
    search.setAttribute('aria-label', T[lang()].search)
    search.value = ''
    state.active = Math.max(0, readOptions(select).findIndex(o => o.selected))
    render()
    panel.hidden = false
    wrap.classList.add('is-open')
    trigger.setAttribute('aria-expanded', 'true')
    // Open upwards when there is no room below
    const rect = trigger.getBoundingClientRect()
    wrap.classList.toggle('opens-up', window.innerHeight - rect.bottom < 300 && rect.top > 300)
    search.focus()
    document.addEventListener('mousedown', onOutside, true)
  }

  const close = (refocus = true) => {
    if (!state.open) return
    state.open = false
    panel.hidden = true
    wrap.classList.remove('is-open')
    trigger.setAttribute('aria-expanded', 'false')
    document.removeEventListener('mousedown', onOutside, true)
    if (refocus) trigger.focus()
  }

  const choose = (o) => {
    if (o.disabled) return
    const option = select.options[o.index]
    if (option && !option.selected) {
      option.selected = true
      select.dispatchEvent(new Event('change', { bubbles: true }))
      select.dispatchEvent(new Event('input', { bubbles: true }))
    }
    sync()
    close()
  }

  const onOutside = (e) => { if (!wrap.contains(e.target)) close(false) }

  trigger.addEventListener('click', () => (state.open ? close() : open()))
  trigger.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open() }
  })
  search.addEventListener('input', () => { state.active = 0; render() })
  search.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); state.active = Math.min(state.active + 1, state.visible.length - 1); render() }
    else if (e.key === 'ArrowUp') { e.preventDefault(); state.active = Math.max(state.active - 1, 0); render() }
    else if (e.key === 'Enter') { e.preventDefault(); const o = state.visible[state.active]; if (o) choose(o) }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() }
    else if (e.key === 'Tab') close(false)
  })
  select.addEventListener('change', sync)

  return { wrap, sync, close, render: () => state.open && render() }
}

export const searchableSelectDirective = {
  mounted(el) {
    if (el.tagName !== 'SELECT' || el.multiple) return
    // Defer custom dropdown DOM build to the next macrotask to avoid blocking initial mount / forced reflow
    el._ssTimer = setTimeout(() => {
      if (!el.isConnected) return
      el._ss = build(el)
      el._ss.sync()
    }, 0)
  },
  // Options and the bound value can change after mount (data loaded from the API, v-model)
  updated(el) {
    if (!el._ss) return
    queueMicrotask(() => { el._ss.sync(); el._ss.render() })
  },
  beforeUnmount(el) {
    if (el._ssTimer) clearTimeout(el._ssTimer)
    el._ss?.close(false)
  },
  unmounted(el) {
    if (el._ssTimer) clearTimeout(el._ssTimer)
    // The inserted trigger/popup are ours to remove
    el._ss?.wrap.remove()
    el.classList.remove('ss-native')
    delete el._ss
  }
}
