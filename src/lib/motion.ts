import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A number that can be set directly (dragging) or glided to a target (choosing a preset).
 * Each frame lands on a real step, so everything calculated from it stays correct on the way.
 */
export function useGlide(initial: number, step: number) {
  const [value, setValue] = useState(initial)
  const [target, setTarget] = useState(initial)
  const frame = useRef(0)

  const set = useCallback((next: number) => {
    cancelAnimationFrame(frame.current)
    setTarget(next)
    setValue(next)
  }, [])

  const glideTo = useCallback((next: number) => {
    cancelAnimationFrame(frame.current)
    if (prefersReducedMotion()) return set(next)
    setTarget(next)
    const from = value
    const duration = 320 + 480 * Math.min(1, Math.abs(next - from) / 0.75)
    let start: number | undefined
    const tick = (now: number) => {
      start ??= now
      const t = Math.min(1, (now - start) / duration)
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
      setValue(t === 1 ? next : Number((Math.round((from + (next - from) * eased) / step) * step).toFixed(6)))
      if (t < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [value, step, set])

  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  return { value, target, set, glideTo }
}

/** Becomes true the first time the element is on screen. */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    if (seen || !ref.current) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { rootMargin: '0px 0px -8% 0px' })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [seen])
  return { ref, seen }
}

/** Tracks the active item in a group, so one marker can slide between items. */
export function useMarker<T extends HTMLElement>(selector: string, active: string) {
  const ref = useRef<T>(null)
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null)
  useLayoutEffect(() => {
    const group = ref.current
    if (!group) return
    const measure = () => {
      const el = group.querySelector<HTMLElement>(selector)
      if (!el) return setBox(null)
      // Measured against the group, because an animating parent changes what offsetLeft is relative to.
      const a = el.getBoundingClientRect()
      const b = group.getBoundingClientRect()
      setBox({ left: a.left - b.left, top: a.top - b.top, width: a.width, height: a.height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(group)
    return () => observer.disconnect()
  }, [selector, active])
  return { ref, box }
}

let introPlayed = false

/** True for the first visit to the home page in this tab's load, so returning visitors to the page do not wait again. */
export function useIntro() {
  const [intro] = useState(() => !introPlayed && !prefersReducedMotion())
  useEffect(() => { introPlayed = true }, [])
  return intro
}

/** Types a value out one character at a time. `skip` ends it at once, for when someone starts using the field. */
export function useTyped(digits: string, enabled: boolean, delay: number) {
  const [count, setCount] = useState(enabled ? 0 : Infinity)
  const typing = count < digits.length
  useEffect(() => {
    if (!typing) return
    const timer = setTimeout(() => setCount((n) => n + 1), count === 0 ? delay : 90)
    return () => clearTimeout(timer)
  }, [typing, count, delay])
  return { text: typing ? digits.slice(0, count) : null, skip: useCallback(() => setCount(Infinity), []) }
}
