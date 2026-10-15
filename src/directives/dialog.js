// v-dialog="onClose": makes an element an accessible modal dialog.
// role="dialog" + aria-modal, labelled by its first heading, focus moves inside on open,
// Tab/Shift+Tab stay inside, Escape calls onClose, and focus returns to the opener on close.

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
let seq = 0

const focusables = (el) => [...el.querySelectorAll(FOCUSABLE)].filter(n => !n.closest('[aria-hidden="true"]') && n.getClientRects().length > 0)

export const dialogDirective = {
  mounted(el, binding) {
    el.setAttribute('role', 'dialog')
    el.setAttribute('aria-modal', 'true')
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
    if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby')) {
      const heading = el.querySelector('h1, h2, h3, h4')
      if (heading) {
        heading.id ||= `dialog-title-${++seq}`
        el.setAttribute('aria-labelledby', heading.id)
      }
    }

    el._dialog = {
      onClose: binding.value,
      opener: document.activeElement instanceof HTMLElement ? document.activeElement : null,
      onKeydown: (e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          el._dialog.onClose?.()
          return
        }
        if (e.key !== 'Tab') return
        const items = focusables(el)
        if (items.length === 0) { e.preventDefault(); el.focus(); return }
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    el.addEventListener('keydown', el._dialog.onKeydown)

    // Prefer the first form field, else the first control, else the dialog itself
    const target = el.querySelector('input:not([type="hidden"]):not([disabled]), select, textarea') || focusables(el)[0] || el
    target.focus({ preventScroll: true })
  },
  updated(el, binding) {
    if (el._dialog) el._dialog.onClose = binding.value
  },
  unmounted(el) {
    if (!el._dialog) return
    el.removeEventListener('keydown', el._dialog.onKeydown)
    const opener = el._dialog.opener
    if (opener && opener.isConnected) opener.focus({ preventScroll: true })
    delete el._dialog
  }
}
