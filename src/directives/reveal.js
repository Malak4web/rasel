// v-reveal: fades and lifts below-the-fold elements into place when they scroll into view.
// Uses IntersectionObserver without calling getBoundingClientRect() in mounted(), avoiding forced reflows.
let observer = null

const getObserver = () => {
  if (observer || typeof IntersectionObserver === 'undefined') return observer
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const el = entry.target
      if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.92) {
        if (el.classList.contains('reveal-pending')) {
          el.classList.add('reveal-in')
          el.classList.remove('reveal-pending')
          setTimeout(() => el.classList.remove('reveal-in'), 1400)
        }
        observer.unobserve(el)
      } else if (!el.dataset.revealArmed) {
        el.dataset.revealArmed = '1'
        el.classList.add('reveal-pending')
      }
    }
  }, { rootMargin: '0px 0px -4% 0px', threshold: 0.01 })
  return observer
}

export const revealDirective = {
  mounted(el, binding) {
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const io = getObserver()
    if (!io) return
    const index = Number(binding.value) || 0
    el.style.setProperty('--reveal-delay', `${Math.min(index, 6) * 80}ms`)
    io.observe(el)
  },
  unmounted(el) {
    observer?.unobserve(el)
  }
}
