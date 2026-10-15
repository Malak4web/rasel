// v-reveal: fades and lifts an element into place the first time it scrolls into view.
// v-reveal="index" staggers siblings (80ms each, capped). Elements already on screen at load,
// browsers without IntersectionObserver and reduced-motion users get no animation at all.
let observer = null

const getObserver = () => {
  if (observer || typeof IntersectionObserver === 'undefined') return observer
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const el = entry.target
      el.classList.add('reveal-in')
      el.classList.remove('reveal-pending')
      observer.unobserve(el)
      // Drop the helper classes once settled so hover transforms stay snappy
      setTimeout(() => el.classList.remove('reveal-in'), 1400)
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 })
  return observer
}

export const revealDirective = {
  mounted(el, binding) {
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const io = getObserver()
    if (!io) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return
    const index = Number(binding.value) || 0
    el.style.setProperty('--reveal-delay', `${Math.min(index, 6) * 80}ms`)
    el.classList.add('reveal-pending')
    io.observe(el)
  },
  unmounted(el) {
    observer?.unobserve(el)
  }
}
