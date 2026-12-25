/**
 * Marks elements with a `data-reveal` attribute as seen when they first scroll into view.
 * The animations are in index.css. Nothing is hidden unless this has started, so the page never depends on it.
 */
export function startReveals() {
  if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue
      ;(e.target as HTMLElement).dataset.seen = 'true'
      seen.unobserve(e.target)
    }
  }, { rootMargin: '0px 0px -8% 0px' })
  const watch = (el: Element) => {
    if (el.matches('[data-reveal]')) seen.observe(el)
    el.querySelectorAll('[data-reveal]').forEach((n) => seen.observe(n))
  }
  document.documentElement.classList.add('reveals')
  watch(document.body)
  new MutationObserver((changes) => {
    for (const c of changes) c.addedNodes.forEach((n) => n instanceof Element && watch(n))
  }).observe(document.body, { childList: true, subtree: true })
}
